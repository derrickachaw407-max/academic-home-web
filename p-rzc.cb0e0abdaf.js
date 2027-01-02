/* Academic-Home 11.6: Ramz's chat, live (p-rzc).
   The chat screen draws each message once and changes only what is new in it, so nothing flashes or jumps:
   - an answer shows as it is written, in short parts, under one line that says what Ramz is really doing
     (each step comes from the server: thinking, a search and its words, pages read, writing, checking)
   - what can be acted on sits in the answer: a question to tap, a draft to edit and keep, steps to tick, a table to
     save, the papers behind it; and right under it, next steps and choices that came with the same answer
   - any part can be reacted to or replied to; your own message can be edited and sent again, with both versions kept
   - an answer can be stopped and carried on; a refresh, a lost connection or a failed answer loses nothing typed
   No request of its own to a model: the next steps, choices and cards are part of the answer that was asked for.
   It takes the place of renderRemyChatMessages and of the answer's streaming (_st52Read, _st52Show, _st52Wait), and
   wraps the sending. Research writing's own chat is not touched. */
(function () {
  "use strict";
  if (window.rzc) return;
  var D = document, H = D.documentElement;
  function $(id) { return D.getElementById(id); }
  function q(s, r) { return (r || D).querySelector(s); }
  function all(s, r) { return [].slice.call((r || D).querySelectorAll(s)); }
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function calm() { try { return !!_reduceMotion(); } catch (e) { return matchMedia("(prefers-reduced-motion: reduce)").matches; } }
  function buzz(k) { try { haptic(k || "select"); } catch (e) {} }
  function toast(m) { try { showToast(m); } catch (e) {} }
  function L() { return remyChatHistory; }
  function rtl() { return H.getAttribute("dir") === "rtl"; }
  function lang() { try { return window.x95 ? x95.lang() : "en"; } catch (e) { return "en"; } }
  var LI = { es: 0, fr: 1, pt: 2, ar: 3, zh: 4, hi: 5 };
  /* the layer's own words (p-rzcw, fetched when another language is chosen), else the app's */
  function T(s, v) {
    var l = lang(), out = s;
    var W = window.RZCW || {}; if (l !== "en") out = (W[s] && W[s][LI[l]]) || (window.x95 ? x95.t(s) : s);
    return v ? out.replace(/\{(\w+)\}/g, function (m, k) { return v[k] != null ? v[k] : m; }) : out;
  }
  function svg(p, cls) { return '<svg' + (cls ? ' class="' + cls + '"' : "") + ' viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + "</svg>"; }
  var I = {
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.5"/><path d="M5 15V6a2 2 0 0 1 2-2h8"/>',
    listen: '<path d="M4 10v4h3.5L12 18V6L7.500 10z"/><path d="M16 9.500a4 4 0 0 1 0 5M18.500 7a7.500 7.500 0 0 1 0 10"/>',
    up: '<path d="M7 11v9H4.500A1.500 1.500 0 0 1 3 18.500v-6A1.500 1.500 0 0 1 4.500 11z"/><path d="M7 11l4-7.500a2 2 0 0 1 2.500 2V9h5a2 2 0 0 1 2 2.300l-1.200 7A2 2 0 0 1 17.300 20H7"/>',
    down: '<path d="M7 13V4H4.500A1.500 1.500 0 0 0 3 5.500v6A1.500 1.500 0 0 0 4.500 13z"/><path d="M7 13l4 7.500a2 2 0 0 0 2.500-2V15h5a2 2 0 0 0 2-2.300l-1.200-7A2 2 0 0 0 17.300 4H7"/>',
    reply: '<path d="M10 6L4.500 11.500 10 17"/><path d="M5 11.500h8.500a6 6 0 0 1 6 6V19"/>',
    more: '<circle cx="5.500" cy="12" r="1.300" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.300" fill="currentColor" stroke="none"/><circle cx="18.500" cy="12" r="1.300" fill="currentColor" stroke="none"/>',
    grow: '<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>',
    edit: '<path d="M4 20l1-4.500L16 4.500a2.100 2.100 0 0 1 3 3L8 18.500z"/><path d="M14 6.500l3 3"/>',
    again: '<path d="M19.500 12a7.500 7.500 0 1 1-2.300-5.400"/><path d="M19.500 4v4h-4"/>',
    select: '<path d="M9 4h6M12 4v16M9 20h6"/><path d="M4 8v8M20 8v8"/>',
    word: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 16h5"/>',
    human: '<path d="M4 15c2.500-4 4.500-4 7 0s4.500 4 7 0"/><path d="M18 4l.8 1.700 1.700.8-1.700.8L18 9l-.8-1.700-1.700-.8 1.700-.8z"/>',
    aid: '<path d="M4 6h10M4 10h7M4 14h5"/><circle cx="15.500" cy="14.500" r="4"/><path d="M18.500 17.500L21 20"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    stop: '<rect x="7" y="7" width="10" height="10" rx="2" fill="currentColor" stroke="none"/>',
    send: '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
    face: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14c.9 1.300 2 2 3.500 2s2.600-.7 3.500-2M9 9.700v.1M15 9.700v.1"/>',
    file: '<path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4"/>',
    clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    save: '<path d="M12 4v11M7.500 11l4.500 4.500L16.500 11"/><path d="M5 19.500h14"/>',
    keep: '<path d="M7 4h10v16l-5-3.500L7 20z"/>',
    tick: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    chevd: '<path d="M6 9l6 6 6-6"/>',
    prev: '<path d="M15 6l-6 6 6 6"/>',
    book: '<path d="M5 4.500A1.500 1.500 0 0 1 6.500 3H19v15H6.500A1.500 1.500 0 0 0 5 19.500z"/><path d="M5 19.500A1.500 1.500 0 0 0 6.500 21H19"/>',
    pen: '<path d="M4 20c4-1 6-3 9-6l5-5a2.100 2.100 0 0 0-3-3l-5 5c-3 3-5 5-6 9z"/>',
    star: '<path d="M12 3.500l2 6.500 6.500 2-6.500 2-2 6.500-2-6.500-6.500-2 6.500-2z"/>',
    heart: '<path d="M12 20s-7.500-4.700-7.500-10.200A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 7.500 2.800C19.500 15.300 12 20 12 20z"/>',
    gotit: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 12.300l2.500 2.500 4.500-5"/>',
    aha: '<path d="M9.500 17.500h5M10.500 20.500h3"/><path d="M12 3.500a6 6 0 0 0-3.600 10.800c.7.600 1.100 1.300 1.100 2.200v1h5v-1c0-.9.400-1.600 1.100-2.200A6 6 0 0 0 12 3.500z"/>',
    wow: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="15" r="1.800"/><path d="M9 9.500v.1M15 9.500v.1"/>',
    huh: '<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.700a2.400 2.400 0 0 1 4.600.9c0 1.700-2.300 1.900-2.300 3.300M12 16.600v.1"/>'
  };
  // what a person can say about a part with one tap; Ramz is told with their next message
  var RX = [["love", "heart", "Love it"], ["got", "gotit", "Got it"], ["aha", "aha", "Now I see"], ["wow", "wow", "Wow"], ["huh", "huh", "Not clear"]];
  var RXI = {}; RX.forEach(function (r) { RXI[r[0]] = r; });

  /* ================================================================ 1. reading an answer into parts */
  var REFS = /^(references|reference list|works cited|bibliography)\s*:?$/i;
  function bare(t) { return t.replace(/^#{1,6}\s+/, "").replace(/\*\*/g, "").trim(); }
  function words(t) { t = String(t || ""); var cjk = (t.match(/[\u3400-\u9fff]/g) || []).length; return (t.match(/\S+/g) || []).length + Math.round(cjk / 2); }
  function isHead(t, before, next, nextLast, live) {
    if (/^#{1,6}\s+\S/.test(t)) return true;
    if (/^\*\*[^*]+\*\*:?$/.test(t) && words(t) <= 14) return true;
    if (before || t.length > 80 || words(t) > 10 || /[.,;:!?…"”’)\]。！？：，؟،।]$/.test(t)) return false;
    if (!/^[A-Z0-9\u00c0-\u00de]|^[^\x00-\u024f]/.test(t) || /^[-*•|>]|^\d{1,3}[.)]\s/.test(t) || t.indexOf("(") >= 0) return false;
    if (next == null) return false;
    if (/^([-*•]|\d{1,3}[.)])\s|^\||^```/.test(next)) return true;
    return next.length > 40 || !!(live && nextLast && next.length > 0);
  }
  function quizOf(lines) {
    var out = [], c = null;
    lines.forEach(function (l) {
      l = l.trim(); if (!l) return; var m;
      if ((m = /^(?:Q\d*[:.)]|\d+[.)])\s*(.+)$/i.exec(l))) { c = { q: m[1], o: [], a: "", w: "" }; out.push(c); return; }
      if (!c) return;
      if ((m = /^\(?([A-F])[).:]\s*(.+)$/.exec(l))) { c.o.push([m[1], m[2]]); return; }
      if ((m = /^(?:Answer|Correct answer)\s*:\s*\(?([A-F])\b/i.exec(l))) { c.a = m[1].toUpperCase(); return; }
      if ((m = /^Why\s*:\s*(.+)$/i.exec(l))) { c.w = m[1]; return; }
      if (c.w) c.w += " " + l; else if (!c.o.length) c.q += " " + l;
    });
    return out.filter(function (x) { return x.o.length >= 2 && x.a && x.o.some(function (o) { return o[0] === x.a; }); });
  }
  var TODO = /^(?:[-*•]\s*)?\[( |x|X|✓)?\]\s+(\S.*)$/;
  function blocksOf(text, live) {
    var lines = String(text || "").replace(/\r/g, "").split("\n"), n = lines.length, out = [], cur = null, refs = null;
    function end() { if (cur) { cur.md = cur.l.join("\n"); out.push(cur); cur = null; } }
    function to(k, l) { if (!cur || cur.k !== k) { end(); cur = { k: k, l: [] }; } cur.l.push(l); }
    for (var i = 0; i < n; i++) {
      var raw = lines[i], t = raw.trim(), m;
      if ((m = /^```+\s*([\w-]*)\s*(.*)$/.exec(t))) {
        end(); var body = [], open = true, kind = (m[1] || "").toLowerCase();
        for (i++; i < n; i++) { if (/^```+\s*$/.test(lines[i].trim())) { open = false; break; } body.push(lines[i]); }
        if (kind === "quiz") out.push({ k: "quiz", qs: quizOf(live && open ? body.slice(0, lastWhole(body)) : body), open: open });
        else if (kind === "draft") out.push({ k: "draft", title: m[2].trim(), body: body.join("\n").trim(), open: open });
        else out.push({ k: "code", md: body.join("\n"), lang: kind, open: open });
        continue;
      }
      if (!t) { if (cur && cur.k === "todo") { var j = i + 1; while (j < n && !lines[j].trim()) j++; if (j < n && TODO.test(lines[j].trim())) continue; } end(); continue; }
      if (REFS.test(bare(t))) {
        var rest = lines.slice(i + 1).map(function (x) { return x.trim(); }).filter(Boolean);
        if (live || rest.some(function (x) { return /\b(1[89]|20)\d\d\b|https?:\/\//.test(x); })) { end(); refs = rest; break; }
      }
      if (/^\|/.test(t) && (/^\|.*\|$/.test(t) || (live && i === n - 1))) { to("table", t); continue; }
      if ((m = TODO.exec(t))) { to("todo", t); continue; }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) { end(); continue; }
      if (/^([-*•]|\d{1,3}[.)])\s+\S/.test(t)) { to("l", raw); continue; }
      if (cur && cur.k === "l" && /^\s{2,}\S/.test(raw)) { cur.l[cur.l.length - 1] += " " + t; continue; }
      var nx = null, nl = false; for (var k = i + 1; k < n; k++) if (lines[k].trim()) { nx = lines[k].trim(); nl = k === n - 1; break; }
      if (isHead(t, !!(i && lines[i - 1].trim()), nx, nl, live)) { end(); out.push({ k: "h", md: bare(t).replace(/:$/, "") }); continue; }
      to("p", raw);
    }
    end();
    out = out.filter(function (b) { return b.k !== "table" || b.l.length > 1 || live; });
    return { list: out, refs: refs };
  }
  // while a question is still arriving, only the questions before it are read
  function lastWhole(body) { for (var i = body.length - 1; i >= 0; i--) if (/^\s*Q\d*[:.)]/i.test(body[i])) return i; return 0; }
  /* short parts: a new one starts at a heading, or at a paragraph once the part has a thought's worth of words. What is
     already on the screen never regroups while the rest arrives. A document (it opens with a heading, or runs long) stays
     one sheet. */
  function partsOf(text, live) {
    var b = blocksOf(text, live), parts = [], cur = null, total = 0, doc = !!(b.list[0] && b.list[0].k === "h"), seen = {};
    b.list.forEach(function (x) {
      if (x.k !== "h" && x.k !== "p" && x.k !== "l") {
        cur = null; seen[x.k] = (seen[x.k] || 0) + 1; x.id = x.k + (seen[x.k] - 1); parts.push(x); return;
      }
      if (cur && !doc && total < 240) {
        var last = cur.bl[cur.bl.length - 1];
        if (x.k === "h") cur = null;
        else if (x.k === "p" && cur.w >= (parts.length === 1 && cur.bl.length === 1 ? 7 : 28) && last.k !== "h" && !/[:：]\s*$/.test(last.md)) cur = null;   // the first thought stands by itself
      }
      if (!cur) { cur = { k: "t", bl: [], w: 0 }; parts.push(cur); }
      var w = words(x.md); cur.bl.push(x); cur.w += w; total += w;
    });
    return { parts: parts, refs: b.refs, words: total };
  }
  // the end of a sentence still being written: marks opened and not closed yet never show
  function tidy(md) {
    if ((md.match(/\*\*/g) || []).length % 2) md = /\*\*\s*$/.test(md) ? md.replace(/\*\*\s*$/, "") : md + "**";
    md = md.replace(/(^|[^*])\*$/, "$1");
    if ((md.match(/`/g) || []).length % 2) md = md + "`";
    return md.replace(/\[([^\]]*)\]\((?:[^)]*)$/, "$1").replace(/!?\[[^\]]{0,80}$/, "").replace(/\s*\[\[[^\]]*$/, "");
  }

  /* the papers and pages behind an answer */
  function refRows(lines) {
    if (!lines || !lines.length || !window.x92) return [];
    try { var d = D.createElement("div"); lines.forEach(function (l) { var p = D.createElement("p"); p.textContent = l; d.appendChild(p); }); var h = D.createElement("p"); h.textContent = "References"; d.insertBefore(h, d.firstChild); return x92.refsOf(d); } catch (e) { return []; }
  }
  function surname(a) { a = String(a || "").trim(); return a.indexOf(",") > 0 ? a.split(",")[0] : a.split(/\s+/).pop(); }
  function host(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }
  function shortBy(r) {
    var a = String(r.authors || "").split(/,\s*(?=[A-Z][^,]+,)|\s*&\s*/).map(function (x) { return (x.match(/^([^,]+),/) || [0, x])[1].trim(); }).filter(Boolean);
    return a.length > 2 ? a[0] + " et al." : a.join(" & ") || r.sur || "";
  }
  function cardsOf(e, refs) {
    var out = refs.map(function (r) { return { r: r, title: r.title || r.ref, by: shortBy(r), at: r.year }; }), seen = {};
    out.forEach(function (c) { seen[(c.r.url || c.title).toLowerCase()] = 1; });
    (e.papers || []).forEach(function (p) {
      if (!p || !p.title) return; var url = p.pdf || p.url || (p.doi ? "https://doi.org/" + p.doi : ""), k = (url || p.title).toLowerCase(); if (seen[k]) return; seen[k] = 1;
      var names = (p.authors || []).map(surname).filter(Boolean), by = names.length > 2 ? names[0] + " et al." : names.join(" & ");
      var full = (p.authors || []).join(", ");
      out.push({ n: p.n, title: p.title, by: by || p.venue || "", at: p.year || "", r: { title: p.title, authors: full || by, year: String(p.year || "n.d."), sur: names[0] || "", doi: p.doi || "", url: url, ref: p.text ? String(p.text).replace(/[*_]/g, "") : [full, "(" + (p.year || "n.d.") + ").", p.title + ".", p.venue ? p.venue + "." : "", url].filter(Boolean).join(" ") } });
    });
    (e.sources || []).forEach(function (s) {
      if (!s || !/^https?:\/\//.test(s.url || "")) return; var k = s.url.toLowerCase(); if (seen[k]) return; seen[k] = 1;
      out.push({ n: s.n, title: s.title || host(s.url), by: host(s.url), at: "", r: { title: s.title || host(s.url), authors: host(s.url), year: "n.d.", sur: host(s.url), doi: "", url: s.url, ref: (s.title || host(s.url)) + ". (n.d.). " + host(s.url) + ". " + s.url } });
    });
    return out;
  }
  function refAt(refs, part) {
    var m = part.trim().match(/^(.+?),?\s+((?:1[89]|20)\d\d[a-z]?)$/); if (!m) return -1;
    var who = m[1].replace(/\bet al\.?/, "").replace(/\s*(&|and)\s.*$/, "").trim().split(/\s+/).pop().toLowerCase();
    for (var i = 0; i < refs.length; i++) if (refs[i].year === m[2] && refs[i].sur.toLowerCase().split(/\s+/).pop() === who) return i;
    return -1;
  }
  // "(Cepeda et al., 2006)" becomes a way to the paper; what sits inside a tag is left alone
  function cite(html, refs) {
    if (!refs.length) return html;
    return html.replace(/\(((?:[^()<>]|&amp;){2,160}?\b(?:1[89]|20)\d\d[a-z]?)\)/g, function (all0, inside) {
      var hit = false, lead = false, out = inside.replace(/&amp;/g, "&").split(/;\s*/).map(function (p, i) {
        var k = refAt(refs, p); if (k < 0) return esc(p);
        if (!i) lead = true;                                   // the "(" is drawn with the first source, so a line never ends on it
        hit = true; return '<button type="button" class="x92-cite' + (i ? "" : " x96-lp") + '" dir="' + (dirOf(p) || "ltr") + '" data-ref="' + k + '" aria-label="' + esc(T("Source: {s}", { s: p })) + '">' + esc(p) + "</button>";
      });
      return hit ? (lead ? "" : "(") + out.join("; ") + ")" : all0;
    });
  }
  // the words of an answer as anyone would paste them: no marks, a quiz with its answers after it
  function plain(e, part) {
    var p = part ? { parts: [part], refs: null } : partsOf(e.content || ""), out = [];
    p.parts.forEach(function (x) { out.push(plainPart(x, e)); });
    if (p.refs && p.refs.length) out.push("References\n" + p.refs.join("\n"));
    return out.filter(Boolean).join("\n\n");
  }
  function strip(md) { return String(md || "").replace(/^#{1,6}\s+/gm, "").replace(/\*\*(.+?)\*\*/g, "$1").replace(/(^|[^*\w])\*(?!\s)([^*\n]+?)\*(?!\w)/g, "$1$2").replace(/`([^`]+)`/g, "$1"); }
  function plainPart(x, e) {
    if (x.k === "t") return x.bl.map(function (b) { return strip(b.md); }).join("\n\n").replace(/\n\n(?=[-*•]|\d+[.)])/g, "\n").trim();
    if (x.k === "quiz") return x.qs.map(function (u, i) { return (i + 1) + ". " + u.q + "\n" + u.o.map(function (o) { return o[0] + ") " + o[1]; }).join("\n"); }).join("\n\n") + "\n\n" + x.qs.map(function (u, i) { return (i + 1) + ". " + u.a + (u.w ? ": " + u.w : ""); }).join("\n");
    if (x.k === "draft") return draftText(e, x);
    if (x.k === "todo") return todoRows(x, e).map(function (r) { return (r.on ? "[x] " : "[ ] ") + strip(r.t); }).join("\n");
    if (x.k === "table") return rowsOf(x).map(function (r) { return r.join("\t"); }).join("\n");
    return x.md || "";
  }
  function rowsOf(x) {
    return x.l.filter(function (l) { return !/^\|?[\s:|-]*-{2,}[\s:|-]*\|?$/.test(l); }).map(function (l) { return l.replace(/^\||\|$/g, "").split("|").map(function (c) { return strip(c.trim()); }); });
  }
  function tap(e, id) { e.tap = e.tap || {}; return (e.tap[id] = e.tap[id] || {}); }
  function got(e, id) { return (e.tap && e.tap[id]) || {}; }
  function draftText(e, x) { var g = got(e, x.id); return g.text != null ? g.text : x.body; }
  function todoRows(x, e) { var g = got(e, x.id).on || {}; return x.l.map(function (l, i) { var m = TODO.exec(l) || [0, "", l]; return { t: m[2], on: g[i] != null ? !!g[i] : /[xX✓]/.test(m[1] || "") }; }); }

  /* ================================================================ 2. drawing the chat */
  var ST = { list: null, n: 0, edit: null, quote: null, A: {}, now: null, follow: null, say: "" };
  var NEXT = null, STOPPED = new WeakMap(), REST = new WeakMap(), TAPS = new WeakMap(), BACK = new WeakSet(), KEYFOR = null;
  function newId() { return "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
  function pending(l) { for (var i = l.length - 1; i >= 0; i--) if (l[i] && l[i].pending) return l[i]; return null; }
  function busy(l) { return !!(RP.busy || pending(l || L())); }
  function research() { try { return _rzMode() === "research" && !aiAttachedFiles.remy; } catch (e) { return false; } }
  function find(id) { var l = L(); for (var i = 0; i < l.length; i++) if (l[i] && l[i].id === id) return i; return -1; }
  function row(id) { return q('#remyChatMessages > [data-rk="' + id + '"]') || q('#x93FullBody > [data-rk="' + id + '"]'); }
  // messages that wait stay last; each message gets its own name, kept with the chat
  function tidyList(l) {
    var w = l.filter(function (e) { return e && e.wait; });
    if (w.length && l.slice(-w.length).some(function (e) { return !e.wait; })) { var rest = l.filter(function (e) { return !(e && e.wait); }); l.length = 0; rest.concat(w).forEach(function (e) { l.push(e); }); }
    var end = l.length - w.length;
    for (var i = 0; i < end; i++) {
      var e = l[i]; if (!e || e.id) continue;
      if (NEXT && e.role === "user" && e.content === NEXT.text && i >= end - 2) {
        e.id = NEXT.id; e.at = NEXT.at; if (NEXT.quote) e.quote = NEXT.quote; if (NEXT.file) e.file = NEXT.file; if (NEXT.att) e.att = NEXT.att; if (NEXT.br) e.br = NEXT.br; ["voice", "pics", "docs"].forEach(function (k) { if (NEXT[k]) e[k] = NEXT[k]; });
      } else if (NEXT && e.role === "assistant" && i === end - 1 && (e.pending || e.ask || e.plan || e.routed)) { e.id = NEXT.slot; e.at = Date.now(); }
      else e.id = newId();
    }
  }
  function kind(e) { return !e ? "" : e.role === "user" ? "me" : e.pending ? "live" : e.limit ? "limit" : ST.A[e.id] ? "live" : e.error ? "err" : e.routed || (e.plan && e.plan.state === "done") ? "job" : e.ask ? "ask" : e.plan ? "plan" : "a"; }
  function part(tag, cls, html, extra) { return "<" + tag + ' class="' + cls + '"' + (extra || "") + ">" + html + "</" + tag + ">"; }
  function btn(act, icon, label, cls, extra) { return '<button type="button" class="' + (cls || "rzc-i") + '" data-rz="' + act + '" data-f="' + act + '"' + (extra || "") + ' aria-label="' + esc(label) + '" title="' + esc(label) + '">' + svg(icon) + "</button>"; }
  function tbtn(act, icon, label, cls, extra) { return '<button type="button" class="' + (cls || "rzc-b2") + '" data-rz="' + act + '" data-f="' + act + '"' + (extra || "") + ">" + (icon ? svg(icon) : "") + "<span>" + esc(label) + "</span></button>"; }

  /* a node's inside changes only when its words do; the button that had the keyboard keeps it */
  function setHtml(n, html) {
    if (n._h === html) return false;
    var a = D.activeElement, k = a && a !== n && n.contains(a) ? a.getAttribute("data-f") : null;
    n._h = html; n.innerHTML = html;
    if (k) { var b = all("[data-f]", n).filter(function (x) { return x.getAttribute("data-f") === k && !x.disabled; })[0] || q("[data-ff]", n) || q("button:not([disabled])", n); if (b) try { b.focus({ preventScroll: true }); } catch (e) {} }
    return true;
  }
  // children by name: what is there stays, what is new comes in, what is gone leaves
  function put(root, want, fresh) {
    var have = {}; [].slice.call(root.children).forEach(function (c) { var k = c._k; if (k && !have[k]) have[k] = c; else if (!c.hasAttribute("data-keepin")) c.remove(); });
    var keys = {}; want.forEach(function (w) { keys[w.key] = 1; });
    for (var gone in have) if (!keys[gone]) { have[gone].remove(); delete have[gone]; }
    var at = root.firstElementChild;
    want.forEach(function (w) {
      var n = have[w.key]; if (n && n._t !== (w.tag || "div")) { n.remove(); n = null; }
      delete have[w.key];
      var isNew = !n;
      if (isNew) { n = D.createElement(w.tag || "div"); n._k = w.key; n._t = w.tag || "div"; }
      if (w.cls != null && n._c !== w.cls) { n._c = w.cls; n.className = w.cls; }
      if (w.attrs) for (var a in w.attrs) { var v = w.attrs[a]; if (v == null) n.removeAttribute(a); else if (n.getAttribute(a) !== String(v)) n.setAttribute(a, v); }
      if (w.kids) put(n, w.kids, fresh); else if (w.html != null) setHtml(n, w.html);
      if (w.after) w.after(n, isNew);
      if (at && at === n) at = at.nextElementSibling; else root.insertBefore(n, at && at.parentNode === root ? at : null);
      if (isNew && fresh) { n.classList.add("rzc-in"); setTimeout(function () { n.classList.remove("rzc-in"); }, 700); }
    });
  }

  /* ---- one answer ---- */
  function blockKids(p, e, o, refs) {
    return p.bl.map(function (b, i) {
      var end = o.live && o.last === p && i === p.bl.length - 1, md = end ? tidy(b.md) : b.md, h;
      if (b.k === "h") return { key: "b" + i, tag: "h3", cls: "rzc-h", html: inline(md) };
      h = _renderRemyMessageBodyHtml(md);
      if (!o.live) { h = _remyCiteLinks(h, e.papers, e.sources); h = cite(h, refs); }
      return { key: "b" + i, cls: "rzc-bl" + (b.k === "l" ? " rzc-li" : "") + (end ? " rzc-end" : ""), html: h };
    });
  }
  function inline(md) { return _renderRemyMessageBodyHtml(md).replace(/^\s*<p[^>]*>|<\/p>\s*$/g, "").replace(/^<(ol|ul)[\s\S]*$/, esc(md)); }
  function rxChip(e, k) {
    var r = e.rx && RXI[e.rx[k]]; if (!r) return "";
    return '<button type="button" class="rzc-rxc rzc-rx-' + r[0] + '" data-rz="unrx" data-k="' + k + '" data-f="rx' + k + '" aria-label="' + esc(T("You: {r}. Tap to take it back", { r: T(r[2]) })) + '">' + svg(I[r[1]]) + "</button>";
  }
  function answerKids(e, o) {
    var P = partsOf(o.text, o.live), refs = o.live ? [] : refRows(P.refs), kids = [];
    var did = !o.live && didOf(e); if (did) kids.push(didKid(e, did));
    P.parts.forEach(function (p, i) {
      o.last = P.parts[P.parts.length - 1];
      var k = "p" + i, chip = o.live ? "" : rxChip(e, k), at = { "data-p": k, tabindex: "0", "aria-keyshortcuts": "Shift+F10" };
      if (p.k === "t") {
        var inn = blockKids(p, e, o, refs);
        if (chip) inn.push({ key: "rx", cls: "rzc-rxs", html: chip });
        if (!o.live && e.rx && e.rx[k] === "huh" && o.newest) inn.push({ key: "huh", cls: "rzc-huh", html: tbtn("part:simpler", "", T("Explain this part more simply"), "rzc-chip") });
        kids.push({ key: k, cls: "rzc-p rzc-t" + (p.w > 150 || P.words > 420 ? " rzc-long" : "") + (chip ? " rzc-has-rx" : ""), attrs: at, kids: inn });
      } else {
        var c = CARD[p.k](p, e, o, refs);
        kids.push({ key: k, cls: "rzc-p rzc-card rzc-k-" + p.k + (chip ? " rzc-has-rx" : "") + (c.cls || ""), attrs: Object.assign({}, at, { "data-card": p.id }), kids: [{ key: "in", cls: "rzc-cin", html: c.html, after: c.after }].concat(chip ? [{ key: "rx", cls: "rzc-rxs", html: chip }] : []) });
      }
    });
    if (o.live) return kids;
    if (e.at && kids.length && /rzc-p/.test(kids[kids.length - 1].cls)) { var lp = kids[kids.length - 1]; lp.cls += " rzc-lastp"; lp.kids = lp.kids.concat([{ key: "tm", cls: "rzc-tm", attrs: { translate: "no" }, html: esc(clock(e.at)) }]); }
    var cards = cardsOf(e, refs);
    if (cards.length) kids.push({ key: "src", cls: "x96-src rzc-src", attrs: { role: "group", "aria-label": T("Sources") }, html: cards.map(function (c, i) {
      return '<button type="button" class="x96-tab rzc-s" data-s="' + i + '" data-f="s' + i + '"><span class="rzc-s-n">' + (c.n || i + 1) + '</span><span class="rzc-s-t">' + esc(strip(c.title)) + '</span><span class="rzc-s-by">' + esc([c.by, c.at].filter(Boolean).join(" · ")) + "</span></button>";
    }).join(""), after: function (n) { n.rzcCards = cards; } });
    if (refs.length || (e.papers || []).length || (e.sources || []).length) kids.push({ key: "refs", cls: "rzc-refs", html: '<h3 class="rzc-h">' + esc(T("References")) + "</h3><ol>" + cards.map(function (c) { return "<li>" + esc(c.r.ref) + "</li>"; }).join("") + "</ol>" });
    var notes = noteHtml(e, cards.length); if (notes) kids.push({ key: "notes", cls: "rzc-notes", html: notes });
    if (e.stopped) kids.push({ key: "stop", cls: "rzc-stopped", html: "<span>" + esc(T("Stopped")) + "</span>" + tbtn("carry", I.again, T("Carry on"), "rzc-chip") });
    if ((e.content || "").trim()) kids.push(footKid(e, o, P));
    var long = P.words >= 60 || refs.length > 0 || P.parts.some(function (p) { return p.k === "table" || p.k === "draft"; });
    kids.push({ key: "grow", tag: "button", cls: "x93-grow rzc-i rzc-grow", attrs: { type: "button", "data-rz": "grow", "data-f": "grow", "aria-label": T("Open this answer full screen"), title: T("Full screen"), hidden: long ? null : "" }, html: svg(I.grow) });
    if (e.why) kids.push({ key: "why", cls: "x92-why rzc-why", attrs: { role: "group", "aria-label": T("What was wrong?") }, html: "<p>" + esc(T("What was wrong?")) + '</p><div class="x92-why-row">' + [["wrong", "Wrong facts"], ["missed", "Missed my question"], ["long", "Too long"], ["unclear", "Hard to follow"]].map(function (r) { return '<button type="button" data-why="' + r[0] + '" data-rz="why:' + r[0] + '" data-f="why' + r[0] + '">' + esc(T(r[1])) + "</button>"; }).join("") + "</div>" });
    return kids;
  }
  function noteHtml(e, some) {
    var h = "";
    if (e.unsourced) h += '<p class="ai-unsourced" role="note">' + esc(T(some ? "Some of this answer has no source. Check it before you rely on it." : "This answer has no sources. Check it before you rely on it.")) + "</p>";
    else if (e.unchecked) h += '<p class="ai-unsourced" role="note">' + esc(T("Not every sentence could be checked against its source this time. Check them before you rely on it.")) + "</p>";
    if (e.noted) h += '<p class="ai-noted" role="note"><span>' + esc(T("Ramz will remember: “{s}”.", { s: String(e.noted).slice(0, 300) })) + '</span> <button type="button" class="ai-noted-go" onclick="openMemory()">' + esc(T("Change")) + "</button></p>";
    return h;
  }
  // what Ramz did on the way, when there was something to it: the search, the pages, how it was worked out
  function didOf(e) { return e.did || ((e.searched && e.searched.length) || e.thinking ? { q: (e.searched || []).slice(0, 3), n: 0 } : null); }
  function didKid(e, d) {
    var open = !!(e.ui && e.ui.did), lab = d.n ? T(d.n === 1 ? "Read 1 page" : "Read {n} pages", { n: d.n }) : d.q && d.q.length ? T("Searched the web") : T("How I worked it out"), rows = [];
    (d.q || []).forEach(function (x) { rows.push(T("Searched for “{q}”", { q: x })); });
    if (d.n) rows.push(T(d.n === 1 ? "Read 1 page" : "Read {n} pages", { n: d.n }));
    try { if (e.thinking) rows = rows.concat(_aiThinkSteps(e.thinking)); } catch (x) {}
    return { key: "did", cls: "rzc-did" + (open ? " open" : ""), html: '<button type="button" class="rzc-did-b" data-rz="did" data-f="did" aria-expanded="' + open + '">' + svg(I.star) + "<span>" + esc(lab) + "</span>" + svg(I.chevd, "rzc-chev") + "</button>" + (open ? "<ol>" + rows.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ol>" : "") };
  }
  function lnKey(id) { return "remy:" + find(id); }
  function footKid(e, o, P) {
    var on = false; try { on = _lnOn(lnKey(e.id)); } catch (x) {}
    var can = false; try { can = listenOk(); } catch (x) {}
    var h = "";
    if (P.parts.length) {
      h = btn("copy", I.copy, T("Copy")) +
        (can ? btn("listen", on ? I.stop : I.listen, on ? T("Stop reading") : T("Listen"), "rzc-i" + (on ? " on" : "")) : "") +
        btn("up", I.up, T("Helpful"), "rzc-i x92-up", ' aria-pressed="' + (e.rate === 1) + '"') +
        btn("down", I.down, T("Not helpful"), "rzc-i x92-down", ' aria-pressed="' + (e.rate === -1) + '"') +
        btn("reply", I.reply, T("Reply")) +
        btn("more", I.more, T("More for this answer"), "rzc-i x93-amore", ' aria-haspopup="menu"');
    }
    return { key: "foot", cls: "rzc-foot" + (o.newest ? "" : " rzc-old"), attrs: { role: "group", "aria-label": T("This answer") }, html: h };
  }

  /* ---- the cards an answer can hold ---- */
  var CARD = {
    quiz: function (p, e, o) {
      var g = got(e, p.id), a = g.a || [], n = p.qs.length, at = Math.min(g.at || 0, n), live = o.live && p.open;
      if (!n) return { html: live ? '<p class="rzc-k">' + esc(T("Writing your questions")) + '</p><div class="rzc-ph"><i></i><i></i></div>' : "<p>" + esc(T("These questions didn’t come through. Ask for them again.")) + "</p>" };
      if (at >= n) {
        if (live) return { html: '<p class="rzc-k">' + esc(T("The next question is on its way")) + '</p><div class="rzc-ph"><i></i><i></i></div>' };
        var right = p.qs.filter(function (u, i) { return a[i] === u.a; }).length;
        return { cls: " rzc-done", html: '<p class="rzc-k">' + esc(T("Your score")) + '</p><p class="rzc-score"><b>' + right + "</b> / " + n + "</p>" +
          '<div class="rzc-dots" aria-hidden="true">' + p.qs.map(function (u, i) { return '<i class="' + (a[i] === u.a ? "ok" : "no") + '"></i>'; }).join("") + "</div>" +
          '<div class="rzc-row">' + (right < n ? tbtn("quiz-over", I.reply, T("Go over what I missed"), "rzc-b1") : "") + tbtn("quiz-look", "", T("See my answers")) + tbtn("quiz-again", I.again, T("Try again")) + "</div>" };
      }
      var u = p.qs[at], pick = a[at], h;
      h = '<p class="rzc-k">' + esc(live ? T("Question {a}", { a: at + 1 }) : T("Question {a} of {b}", { a: at + 1, b: n })) + "</p>" + '<p class="rzc-qq" id="rzq-' + e.id + p.id + '">' + inline(u.q) + '</p><div class="rzc-opts" role="group" aria-labelledby="rzq-' + e.id + p.id + '">' +
        u.o.map(function (x) {
          var ok = pick && x[0] === u.a, no = pick && x[0] === pick && !ok;
          return '<button type="button" class="rzc-opt' + (ok ? " ok" : no ? " no" : pick ? " off" : "") + '" data-rz="pick:' + x[0] + '" data-f="pick' + x[0] + '"' + (pick ? ' aria-disabled="true"' : "") + "><b>" + x[0] + "</b><span>" + inline(x[1]) + "</span>" + (ok ? svg(I.tick) + '<em class="sr-only">' + esc(T("Right answer")) + "</em>" : no ? svg(I.x) + '<em class="sr-only">' + esc(T("Your answer")) + "</em>" : "") + "</button>";
        }).join("") + "</div>";
      if (pick) h += '<p class="rzc-fb ' + (pick === u.a ? "ok" : "no") + '" role="status"><b>' + esc(T(pick === u.a ? "Right." : "Not quite.")) + "</b> " + (u.w ? inline(u.w) : "") + "</p>" +
        '<div class="rzc-row">' + (g.look && at === 0 ? "" : at > 0 && g.look ? tbtn("quiz-prev", "", T("Back")) : "") + tbtn("quiz-next", "", T(at + 1 < n || live ? "Next question" : "See my score"), "rzc-b1", " data-ff") + "</div>";
      return { html: h };
    },
    draft: function (p, e, o) {
      var g = got(e, p.id), txt = draftText(e, p), ed = ST.draft === e.id + p.id && !o.live, title = p.title || T("Draft");
      if (ed) return { cls: " rzc-editing", html: '<p class="rzc-k">' + esc(title) + '</p><textarea class="rzc-ta" aria-label="' + esc(title) + '" data-f="ta" spellcheck="true">' + esc(txt) + '</textarea><div class="rzc-row">' + tbtn("draft-done", I.tick, T("Done"), "rzc-b1") + "</div>", after: function (n) { var t = q("textarea", n); if (t && !t._on) { t._on = 1; sizeTa(t); if (ST.draftFocus) { ST.draftFocus = 0; t.focus({ preventScroll: true }); } } } };
      var body = txt.split(/\n{2,}/).map(function (b) { return "<p>" + inline(o.live ? tidy(b) : b) + "</p>"; }).join("");
      return { html: '<p class="rzc-k">' + esc(title) + '</p><div class="rzc-paper">' + (body || '<div class="rzc-ph"><i></i><i></i></div>') + "</div>" + (o.live ? "" : '<div class="rzc-row">' + tbtn("draft-edit", I.edit, T("Edit"), "rzc-b1") + tbtn("draft-copy", I.copy, T("Copy")) + tbtn("draft-write", I.pen, T("Open in Write")) + (g.text != null && g.text !== p.body ? tbtn("draft-undo", I.again, T("Undo my changes")) : "") + "</div>") };
    },
    todo: function (p, e, o) {
      var rows = todoRows(p, e), done = rows.filter(function (r) { return r.on; }).length, g = got(e, p.id);
      return { html: '<p class="rzc-k">' + esc(T("{a} of {b} done", { a: done, b: rows.length })) + '</p><div class="rzc-prog" role="progressbar" aria-label="' + esc(T("Done")) + '" aria-valuemin="0" aria-valuemax="' + rows.length + '" aria-valuenow="' + done + '"><i style="width:' + Math.round(100 * done / rows.length) + '%"></i></div><ul class="rzc-tl">' +
        rows.map(function (r, i) { return '<li><button type="button" role="checkbox" aria-checked="' + r.on + '" data-rz="tick:' + i + '" data-f="tick' + i + '"><i>' + svg(I.tick) + "</i><span>" + inline(o.live ? tidy(r.t) : r.t) + "</span></button></li>"; }).join("") + "</ul>" +
        (o.live ? "" : '<div class="rzc-row">' + tbtn("todo-keep", g.kept ? I.tick : I.keep, g.kept ? T("Kept in {p}", { p: g.kept }) : T("Keep in a project")) + tbtn("todo-copy", I.copy, T("Copy")) + "</div>") };
    },
    table: function (p, e, o, refs) {
      var h = _renderRemyMessageBodyHtml(p.l.join("\n") + (o.live && p.l.length === 1 ? "\n|---|" : ""));
      return { html: '<div class="rzc-tw" tabindex="0" role="region" aria-label="' + esc(T("Table")) + '">' + (o.live ? h : cite(h, refs)) + "</div>" + (o.live ? "" : '<div class="rzc-row">' + tbtn("table-copy", I.copy, T("Copy")) + tbtn("table-save", I.save, T("Save for Excel")) + tbtn("table-full", I.grow, T("Full screen")) + "</div>") };
    },
    code: function (p, e, o) {
      return { html: '<pre class="rzc-code" tabindex="0" translate="no"><code>' + esc(p.md) + "</code></pre>" + (o.live ? "" : '<div class="rzc-row">' + tbtn("code-copy", I.copy, T("Copy")) + "</div>") };
    }
  };
  function sizeTa(t) { t.style.height = "auto"; t.style.height = Math.max(120, t.scrollHeight + 2) + "px"; }

  /* ---- the rows of the chat ---- */
  function meKids(e, i, l) {
    var k = [], h = "";
    if (e.quote) h += '<button type="button" class="rzc-q" data-rz="jump" data-f="jump" aria-label="' + esc(T("Your reply is to: {s}", { s: e.quote.text })) + '"><b>Ramz</b><span>' + esc(e.quote.text) + "</span></button>";
    if (e.pics && e.pics.length) h += '<span class="rzc-pics rzc-pics-' + Math.min(4, e.pics.length) + '">' + e.pics.map(function (p, n) { return '<button type="button" class="rzc-pic" data-rz="pic:' + n + '" data-f="pic' + n + '" aria-label="' + esc(T("Open the picture")) + '"><img alt="" src="' + esc(p) + '"></button>'; }).join("") + "</span>";
    if (e.voice) h += voiceHtml(e.voice);
    var docs = e.file && (!e.pics || !e.pics.length || e.docs);
    if (docs) h += '<span class="rzc-f">' + svg(I.file) + "<span>" + esc(e.docs || e.file.name) + "</span></span>";
    k.push({ key: "b", cls: "chat-bubble-user rzc-u" + (e.quote ? " rzc-u-q" : "") + (e.pics && e.pics.length ? " rzc-u-p" : "") + (e.voice ? " rzc-u-v" : "") + (dirOf(e.content) && dirOf(e.content) !== (rtl() ? "rtl" : "ltr") ? " rzc-u-x" : ""), attrs: { tabindex: "0", "aria-keyshortcuts": "Shift+F10", "data-p": "me" }, html: h + '<span class="rzc-ut">' + esc(e.content) + "</span>" + timeHtml(e, i, l) });
    if (e.br && e.br.v.length > 1) k.push({ key: "v", cls: "rzc-ver", attrs: { role: "group", "aria-label": T("Versions of your message") }, html: btn("ver:-1", I.prev, T("Earlier version"), "rzc-vb", e.br.i ? "" : " disabled") + "<span>" + esc(T("{a} of {b}", { a: e.br.i + 1, b: e.br.v.length })) + "</span>" + btn("ver:1", I.chev, T("Later version"), "rzc-vb", e.br.i < e.br.v.length - 1 ? "" : " disabled") });
    if (e.wait) {
      var off = navigator.onLine === false, held = !busy(l) && !off;
      k.push({ key: "w", cls: "rzc-w", html: svg(I.clock) + "<span>" + esc(T(off ? "Goes when you’re back online" : held ? "Not sent yet" : "Goes when Ramz has finished")) + "</span>" + (held ? tbtn("now", "", T("Send now"), "rzc-wb") : "") + tbtn("back", "", T("Take back"), "rzc-wb") });
    }
    return k;
  }
  function rows(l) {
    var out = [], last = l.length - 1; while (last >= 0 && l[last].wait) last--;
    l.forEach(function (e, i) {
      if (!e) return;
      var p = l[i - 1], t = kind(e), at = { "data-rk": e.id, "data-kind": t };
      if (e.at && (!i || (p && p.at && dayKey(p.at) !== dayKey(e.at)))) out.push({ key: e.id + "t", cls: "rzc-time", attrs: { translate: "no" }, html: "<span>" + esc(day(e.at)) + "</span>" });
      if (t === "me") return out.push({ key: e.id, cls: "rzc-me" + (e.wait ? " rzc-waits" : "") + (ST.edit && ST.edit.id === e.id ? " rzc-edited" : ""), attrs: Object.assign({ translate: "no" }, at), kids: meKids(e, i, l) });
      if (t === "live") {
        var A = ST.A[e.id], txt = A ? A.text().slice(0, A.shown) : "";
        if (txt.trim()) out.push({ key: e.id, tag: "article", cls: "chat-bubble-assistant rzc-a rzc-on", attrs: Object.assign({ "data-x92": "1", "aria-busy": "true", "aria-label": "Ramz" }, at), kids: answerKids(e, { live: true, text: txt }) });
        return out.push(nowRow(e, !txt.trim()));
      }
      if (t === "err" || t === "limit") {
        if (e.text) out.push({ key: e.id, tag: "article", cls: "chat-bubble-assistant rzc-a rzc-cut", attrs: Object.assign({ "data-x92": "1", "aria-label": "Ramz" }, at), kids: answerKids(e, { live: true, text: e.text }) });
        return out.push({ key: e.id + "e", cls: "rzc-err " + (t === "limit" ? "chat-bubble-upsell" : "chat-bubble-error"), attrs: { "data-of": e.id, role: "alert" }, html: "<p>" + esc(T(e.content)) + "</p>" + (t === "limit" ? '<button type="button" class="chat-upsell-btn" onclick="switchTab(\'pricing\')">' + esc(T("See Scholar")) + "</button>"
          : '<div class="rzc-row">' + tbtn("retry", I.again, T("Retry"), "rzc-b1 chat-retry-btn") + tbtn("err-edit", I.edit, T("Edit")) + tbtn("err-copy", I.copy, T("Copy")) + "</div>") });
      }
      if (t === "job") { out.push(jobRow(e, i)); var jn = i === last && !busy(l) && jobNext(e); if (jn) out.push(jn); return; }
      if (t === "ask" || t === "plan") return out.push({ key: e.id, cls: "rzc-old1", attrs: at, html: planHtml(e, i, t, i === last), after: planOpen(e) });
      out.push({ key: e.id, tag: "article", cls: "chat-bubble-assistant rzc-a" + (i === last ? " rzc-new" : ""), attrs: Object.assign({ "data-x92": "1", "aria-busy": null, "aria-label": "Ramz" }, at), kids: answerKids(e, { newest: i === last, text: e.content || "" }), after: function (n) { wire(n, e); } });
      if (i === last && !busy(l)) { var nx = nextRow(e, i); if (nx) out.push(nx); }
    });
    return out;
  }
  // a citation knows its paper; an answer read before the words were ready is read once
  function wire(n, e) {
    var need = all(".x92-cite", n).filter(function (b) { return !b.x92ref; }); if (!need.length) return;
    var refs = refRows(partsOf(e.content || "").refs); need.forEach(function (b) { b.x92ref = refs[+b.dataset.ref]; });
  }
  /* what to do next: Ramz's own choices or next steps, which came with the answer, or the app's */
  var STEPS = [["simpler", "Explain more simply"], ["example", "Give an example"], ["quiz", "Quiz me on this"], ["steps", "Step by step"], ["shorter", "Shorter"], ["exam", "As an exam answer"], ["map", "Mind map"], ["slides", "Make slides"]];
  function nextRow(e, i) {
    if (e.stopped && !(e.content || "").trim()) return null;
    if (ST.edit) return null;
    // a quiz being answered has the next question as its next step
    if (partsOf(e.content || "").parts.some(function (p) { return p.k === "quiz" && p.qs.length && (got(e, p.id).at || 0) < p.qs.length; })) return null;
    if (e.choices && e.choices.length) return { key: e.id + "n", cls: "remy-followups rzc-choose", attrs: { role: "group", "aria-label": T("Choices"), "data-x93": "1", "data-of": e.id, translate: "no" }, html: e.choices.map(function (c, k) { return tbtn("choice:" + k, "", c, "rzc-c"); }).join("") + tbtn("other", I.pen, T("Something else"), "rzc-c rzc-c-o") };
    var own = (e.next || []).slice(0, 3), all8 = !!(e.ui && e.ui.steps), h = "";
    if (e.cut) h += tbtn("step:more", I.again, T("Carry on"), "intent-chip rzc-chip rzc-b1c");
    own.forEach(function (n, k) { h += tbtn("next:" + k, "", n, "intent-chip rzc-chip"); });
    var app = STEPS.filter(function (s, k) { return own.length ? all8 : k < 3 || all8; });
    app.forEach(function (s) { h += tbtn("step:" + s[0], "", T(s[1]), "intent-chip rzc-chip"); });
    h += tbtn("steps", all8 ? "" : "", T(all8 ? "Fewer" : "More"), "intent-chip rzc-chip rzc-chip-m", ' aria-expanded="' + all8 + '"');
    return { key: e.id + "n", cls: "remy-followups rzc-next", attrs: { role: "group", "aria-label": T("Next steps"), "data-x93": "1", "data-of": e.id, translate: "no" }, html: h };
  }
  // Ramz's question before making something, and what Ramz can make: the app's own cards, with words in the person's language
  function planHtml(e, i, t, last) {
    var h = t === "ask" ? _remyAskHtml(e, i) : _remyPlanHtml(e, i);
    if (t === "ask" && !last) h = h.replace(/<div class="remy-followups[\s\S]*?<\/div>/, "");
    return h.replace(/class="chat-bubble chat-bubble-assistant/, 'class="chat-bubble-assistant rzc-pl').replace(/class="remy-followups/g, 'data-x93="1" class="remy-followups');
  }
  function planOpen(e) {
    return function (n) {
      if (!n._w) { n._w = 1; }
      if (lang() !== "en") all("p, h3, li, button", n).forEach(function (x) { if (!x.children.length && !x._t) { x._t = 1; x.textContent = T(x.textContent); } });
    };
  }

  /* ---- the line that says what Ramz is doing ---- */
  function nowText(e) {
    var v = ST52.live.get(e) || {}, s = v.step;
    if (BACK.has(e)) return T("Getting your answer back");
    if (e.planning) return T("Looking at what you need");
    if (!s) return v.file || e.file ? T("Reading {f}", { f: v.file || e.file }) : T("Reading your question");
    if (s.k === "search") return s.q ? T("Searching the web for “{q}”", { q: s.q }) : T("Searching the web");
    if (s.k === "pages") return T(s.n === 1 ? "Reading 1 page" : "Reading {n} pages", { n: s.n });
    if (s.k === "write") return T("Writing the answer");
    if (s.k === "check") return T("Checking it against its sources");
    return T("Thinking it through");
  }
  function nowRow(e, first) {
    var w = e.pending ? nowText(e) : T("Writing the answer"), t0 = (ST52.live.get(e) || {}).t0 || e.t0 || 0, s = t0 && e.pending ? Math.round((Date.now() - t0) / 1000) : 0;
    return { key: "now", cls: "rzc-now" + (first ? " rzc-first" : ""), attrs: { "data-of": e.id, translate: "no" }, kids: [
      { key: "l", cls: "rzc-now-l", kids: [{ key: "s", tag: "span", cls: "rzc-star", attrs: { "aria-hidden": "true" }, html: svg(I.star) }, { key: "w", tag: "span", cls: "rzc-now-w", html: esc(w), after: function (n, isNew) { if (!isNew && n._w !== w && n.animate && !calm()) n.animate([{ opacity: 0, transform: "translateY(5px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "ease-out" }); n._w = w; } }, { key: "t", tag: "span", cls: "rzc-now-t", attrs: { "aria-hidden": "true" }, html: s > 5 ? s + " s" : "" }] }
    ].concat(first ? [{ key: "p", cls: "rzc-ph rzc-ph-a", attrs: { "aria-hidden": "true" }, html: "<i></i><i></i><i></i>" }] : []) };
  }

  /* ---- the whole chat ---- */
  function render() {
    var root = $("remyChatMessages"), l = L(); if (!root) return;
    try { _rememberRemyWelcome(); } catch (e) {}
    tidyList(l);
    // the planner takes a message out and puts it straight back when it is an ordinary question: nothing is drawn in between
    if (NEXT && !render.now && row(NEXT.id) && find(NEXT.id) < 0 && ST.list === l) { Promise.resolve().then(function () { render.now = 1; try { render(); } finally { render.now = 0; } }); return; }
    saveChats();
    if (root.getAttribute("aria-live") !== "off") root.setAttribute("aria-live", "off");
    if (!l.length) { ST.list = l; ST.n = 0; all("#remyChatMessages > [data-rk], #remyChatMessages > .rzc-now, #remyChatMessages > .remy-followups").forEach(function (x) { x.remove(); }); return sendBtn(); }
    var same = ST.list === l, want = rows(l), fresh = same && !calm() && Math.abs(want.length - ST.n) < 6;
    ST.list = l; ST.n = want.length;
    // an answer that is open full screen stays there; its place in the chat is kept by the full screen page
    var out = q("#x93FullBody > [data-rk]"); if (out) want = want.filter(function (w) { return w.key !== out.getAttribute("data-rk"); });
    all("#remyChatMessages > *").forEach(function (c) { if (!c._k && !c.hasAttribute("data-rk")) c.remove(); });
    var keep = anchor(root);
    putRows(root, want, fresh);
    keep();
    paintBits(); farSoon();
  }
  function putRows(root, want, fresh) {
    // the comment that marks a full-screen answer's place is left where it is
    put(root, want, fresh);
  }
  // what the person is reading stays where it is when something above it changes
  function anchor(root) {
    if (ST.follow && ST.follow.on) return function () {};
    var top = headBottom(), pick = null, c = root.children;
    for (var i = 0; i < c.length; i++) { var r = c[i].getBoundingClientRect(); if (r.bottom > top + 4) { pick = [c[i], r.top]; break; } }
    return function () { if (pick && pick[0].isConnected) { var d = pick[0].getBoundingClientRect().top - pick[1]; if (Math.abs(d) > 1) yTo(yNow() + d / (SG.on ? zoom() : 1)); } };
  }
  // the row about this chat in What's new
  function newsWords() { all("[data-rz-say]").forEach(function (e) { var t = T(e.getAttribute("data-rz-say")); if (e.textContent !== t) e.textContent = t; }); }
  function paintBits() { sendBtn(); headWords(); downBtn(); bar(); }
  // which way the words run, by their first letter
  function dirOf(t) { var m = /[A-Za-z\u00C0-\u024F\u0370-\u058F\u0900-\u0DFF\u4E00-\u9FFF]|[\u0590-\u08FF\uFB1D-\uFEFC]/.exec(String(t || "")); return !m ? "" : /[\u0590-\u08FF\uFB1D-\uFEFC]/.test(m[0]) ? "rtl" : "ltr"; }
  function sendBtn() {
    var b = $("remyChatSendBtn"), ta = $("remyInput"); if (!b || !ta) return;
    // on Ramz's other pages: words or a file in the box, or work under way, and the button is Send; else it is the microphone
    if (SG.on && !SG.chat) { var tn = toolNow(), tb = $(tn.box), ts = $(tn.send), tc = $(tn.box.replace("Input", "AttachmentChipRow")), bx = q("#aiComposer .ai-box"); if (bx) { var th = !!(tb && tb.value.trim()) || !!(tc && tc.offsetHeight) || !!(ts && (ts.disabled || ts.getAttribute("aria-busy") === "true" || /\b(busy|loading)\b/.test(ts.className))); bx.classList.toggle("rzc-has", th); bx.classList.toggle("x93-has", th); } all("#aiComposer .chat-send-btn").forEach(function (n) { n.classList.toggle("rzc-go", n === ts); }); return; }
    if (SG.on) all("#aiComposer .chat-send-btn").forEach(function (n) { n.classList.toggle("rzc-go", n === b); });
    var slot = pending(L()), stop = !!slot && !slot.planning && !has() && !ST.edit, lab = stop ? "Stop" : ST.edit ? "Send the new version" : "Send";
    b.disabled = false;
    var box = q("#aiComposer .ai-box"), rec = !!(REC && REC.t0); if (box) { box.classList.toggle("x93-has", stop || !!ta.value.trim()); box.classList.toggle("rzc-has", stop || has() || !!ST.edit || rec); }
    if (b._s === stop + lab + lang()) return; b._s = stop + lab + lang();
    b.classList.toggle("stop", stop); b.classList.toggle("rzc-stop", stop);
    b.setAttribute("aria-label", T(lab)); b.innerHTML = svg(stop ? I.stop : ST.edit ? I.tick : I.send);
  }
  // the header says the same thing in one word
  function headWords() {
    var b = $("x93Busy"), slot = pending(L()); if (!b) return;
    var on = !!slot, s = on && (ST52.live.get(slot) || {}).step, w = !on ? "" : T(!s || s.k === "think" ? "thinking" : s.k === "search" ? "searching" : s.k === "pages" ? "reading" : s.k === "check" ? "checking" : "writing");
    b.setAttribute("translate", "no"); if (on && b.textContent !== w) b.textContent = w; if (b.hidden === on) b.hidden = !on;
    var t = b.closest(".rz77"); if (t) t.classList.toggle("x93-is-busy", on);
  }
  function say(t) { var s = $("rzcSay"); if (!s) { s = D.createElement("div"); s.id = "rzcSay"; s.className = "sr-only"; s.setAttribute("role", "status"); s.setAttribute("aria-live", "polite"); s.setAttribute("translate", "no"); ($("aiRemyPanel") || D.body).appendChild(s); } s.textContent = ""; setTimeout(function () { s.textContent = t; }, 60); }

  /* ================================================================ 3. an answer as it is written */
  /* Words come in bursts; they are shown at a steady pace, a little faster the more there is to catch up with. Only the
     part being written is drawn again, about twenty times a second, less often on a slow phone. */
  var RUN = { raf: 0, last: 0, gap: 50 };
  function startWriting(id, text, shown) { ST.A[id] = { text: text, shown: shown || 0, done: false }; run(); }
  function run() { if (!RUN.raf) RUN.raf = requestAnimationFrame(step); }
  function step(ts) {
    RUN.raf = 0; var ids = Object.keys(ST.A), more = false; if (!ids.length) return follow();
    if (ts - RUN.last < RUN.gap) { follow(); return run(); }
    RUN.last = ts;
    ids.forEach(function (id) {
      var A = ST.A[id], t = A.text(), left = t.length - A.shown, i = find(id);
      if (i < 0) { delete ST.A[id]; return; }
      if (left > 0) {
        var add = calm() || D.hidden ? left : A.done ? Math.max(26, Math.ceil(left / 6)) : Math.max(4, Math.ceil(left / 7)), to = Math.min(t.length, A.shown + add);
        if (to < t.length) { var m = /^\S{0,24}(?=\s)/.exec(t.slice(to)); if (m) to += m[0].length; }
        A.shown = to; A.drew = false;
      } else if (left < 0) { A.shown = t.length; A.drew = false; }
      if (A.done && A.shown >= t.length) { delete ST.A[id]; finished(id); return; }
      if (!A.drew) { A.drew = true; var c0 = performance.now(); live(id, A); RUN.gap = Math.min(220, Math.max(50, (performance.now() - c0) * 5)); }
      if (A.shown < t.length || !A.done) more = true;
    });
    follow(); if (more || (ST.follow && ST.follow.on)) run();
  }
  function live(id, A) {
    var i = find(id), e = L()[i], root = $("remyChatMessages"); if (!e || !root) return;
    var n = row(id), txt = A.text().slice(0, A.shown); if (!txt.trim()) return;
    if (!n || n.getAttribute("data-kind") !== "live") return render();
    put(n, answerKids(e, { live: true, text: txt }), !calm());
    var now = q("#remyChatMessages > .rzc-now"); if (now && now.classList.contains("rzc-first")) render();
    downBtn();
  }
  function finished(id) {
    var e = L()[find(id)]; render(); follow();
    if (e && !e.error) { var P = partsOf(e.content || "").parts[0]; say(T("Ramz answered") + ": " + (P ? plainPart(P, e).replace(/\s+/g, " ").slice(0, 280) : "")); }
    setTimeout(drain, 350);
  }
  // the page follows the answer until the question reaches the top, then leaves the rest to the reader
  function followStart(id) { ST.follow = { on: true, id: id, mode: "q", y: null }; run(); }
  function followTarget() {
    var max = yMax(), F = ST.follow; if (F.mode === "end") return max;
    var r = row(F.id); if (!r) return max;
    return Math.max(0, Math.min(max, yOf(r) - (sc() ? 0 : headH()) - 8));   // in the chat the scrolling space already starts under the name
  }
  function follow() {
    var F = ST.follow; if (!F || !F.on || !onScreen()) return;
    var y = yNow(), to = followTarget(), d = to - y;
    if (Math.abs(d) > 1) { yTo(calm() || Math.abs(d) < 5 ? to : y + d * 0.24); F.still = 0; }
    else if (++F.still > 40 && !pending(L()) && !Object.keys(ST.A).length) F.on = false;
    if (F.on && !RUN.raf) run();
  }
  function onScreen() { var v = $("remyChatView"); return !!v && v.offsetParent !== null; }
  function letGo() { if (ST.follow && ST.follow.on) { ST.follow.on = false; downBtn(); } }
  ["wheel", "touchmove"].forEach(function (k) { addEventListener(k, function (e) { if (ST.follow && ST.follow.on && !(e.target.closest && e.target.closest("#aiComposer"))) letGo(); }, { passive: true }); });
  D.addEventListener("keydown", function (e) { if (/^(PageUp|PageDown|Home|End|ArrowUp|ArrowDown| )$/.test(e.key) && !/^(TEXTAREA|INPUT)$/.test((D.activeElement || {}).tagName || "")) letGo(); }, true);
  // where the down button goes: above the message box at the end, the middle or the start, wherever no words lie under it
  function place121(b, c) {
    var cr = c.getBoundingClientRect(), list = $("remyChatMessages"); if (!cr.width || !list) return;
    var h = b.offsetHeight || 44, top = cr.top + (parseFloat(getComputedStyle(b).top) || -46), rtlOn = rtl();
    var xs = [cr.right - 14 - h, cr.left + cr.width / 2 - h / 2, cr.left + 14]; if (rtlOn) xs = [xs[2], xs[1], xs[0]];
    var bubbles = [].slice.call(list.querySelectorAll('[class*="chat-bubble"], .remy-followups, .rzc-acts, .rzc-foot'));
    function words(x) {
      var r = { l: x - 4, r: x + h + 4, t: top - 4, b: top + h + 4 };
      for (var i = 0; i < bubbles.length; i++) {
        var br = bubbles[i].getBoundingClientRect(); if (br.right < r.l || br.left > r.r || br.bottom < r.t || br.top > r.b) continue;
        var w = D.createTreeWalker(bubbles[i], NodeFilter.SHOW_TEXT), n;
        while ((n = w.nextNode())) { if (!n.textContent.trim()) continue; var rg = D.createRange(); rg.selectNodeContents(n); var qs = rg.getClientRects();
          for (var k = 0; k < qs.length; k++) { var q = qs[k]; if (q.right > r.l && q.left < r.r && q.bottom > r.t && q.top < r.b) return true; } }
      }
      return false;
    }
    var x = xs[0]; for (var i = 0; i < xs.length; i++) if (!words(xs[i])) { x = xs[i]; break; }
    b.style.insetInlineStart = "auto"; b.style.insetInlineEnd = "auto"; b.style.right = "auto"; b.style.left = Math.round(x - cr.left) + "px";
  }
  function downBtn() {
    var c = $("aiComposer"), b = $("rzcDown"); if (!c) return;
    if (!b) {
      b = D.createElement("button"); b.type = "button"; b.id = "rzcDown"; b.className = "rzc-down"; b.hidden = true; b.innerHTML = svg('<path d="M12 5v14"/><path d="M6 13l6 6 6-6"/>'); b.setAttribute("translate", "no");
      b.addEventListener("click", function () { ST.follow = { on: true, id: null, mode: "end", still: 0 }; run(); buzz(); });
      c.appendChild(b);
    }
    var far = onScreen() && L().length > 0 && yMax() - yNow() > 180 && !(ST.follow && ST.follow.on && ST.follow.mode === "end");
    if (b.hidden === far) { b.hidden = !far; b.setAttribute("aria-label", T("Go to the newest")); }
    var w = !!pending(L()) || Object.keys(ST.A).length > 0; b.classList.toggle("rzc-more", w);
  }
  // the app's older button for the same thing gives way in this chat (it stays elsewhere)
  var latest0 = _scrollChatToLatest; _scrollChatToLatest = function (id) { if (id !== "remyChatView") return latest0.apply(this, arguments); if (!onScreen() || (ST.follow && ST.follow.on)) return; yTo(yMax()); };
  var j0 = _j76Sync; _j76Sync = function () { var r = j0.apply(this, arguments); if (J76.el && J76.on) J76.el.hidden = onScreen(); return r; };
  addEventListener("scroll", function () { if (!downBtn.t) downBtn.t = setTimeout(function () { downBtn.t = 0; downBtn(); }, 90); }, { passive: true });

  // the stream, line by line: each step is one the server took
  _st52Read = function (resp, v, inner, key) {
    var rd = resp.body.getReader(), dec = new TextDecoder(), buf = "", at = Date.now(), end = null, over = false;
    if (!v.slot) { var s0 = pending(v.list); if (s0) { v.slot = s0; ST52.live.set(s0, v); } }
    if (v.slot && key && !v.slot.once) { v.slot.once = key; saveChats(); }
    return new Promise(function (ok, no) {
      var poll = setInterval(function () { if (Date.now() - at > ST52.QUIET_MS) lost(); }, 4000);
      function shut() { clearInterval(poll); v.over = true; try { var c = rd.cancel(); if (c && c.catch) c.catch(function () {}); } catch (e) {} }
      function done() { if (over) return; over = true; shut(); if (end[1] === 200 && end[0] && end[0].cut && v.slot) ST52.cut.add(v.slot); ok(_st52Answer(end[0], end[1])); }
      function lost() { if (over) return; over = true; shut(); if (key) _st52Collect(inner, key).then(ok, no); else no(new Error("The connection dropped before Ramz finished. Please try again.")); }
      function line(x) {
        x = x.trim(); if (!x) return; var m = null; try { m = JSON.parse(x); } catch (e) { return; }
        if (!m || typeof m !== "object") return;
        if (v.slot && (typeof m.t === "string" || m.step)) mark(v.slot, 2);
        if (typeof m.t === "string") { v.text += m.t; _st52Show(v); }
        else if (typeof m.set === "string") { v.text = m.set; _st52Show(v); }
        else if (m.step) onStep(v, m);
        else if (m.done && typeof m.done === "object") end = [m.done, 200];
        else if (typeof m.error === "string") end = [{ error: m.error }, +m.status || 502];
      }
      function pump() {
        rd.read().then(function (r) {
          if (over) return; if (r.done) { if (buf.trim()) line(buf); return end ? done() : lost(); }
          at = Date.now(); buf += dec.decode(r.value, { stream: true }); var k;
          while ((k = buf.indexOf("\n")) >= 0) { line(buf.slice(0, k)); buf = buf.slice(k + 1); }
          if (end) done(); else pump();
        }, function () { if (end) done(); else lost(); });
      }
      pump();
    });
  };
  function onStep(v, m) {
    v.did = v.did || { q: [], n: 0 };
    if (m.step === "search" && m.q) v.did.q.push(String(m.q).slice(0, 120));
    if (m.step === "pages") v.did.n = Math.max(v.did.n, +m.n || 0);
    v.step = { k: m.step, q: m.q ? String(m.q).slice(0, 80) : "", n: +m.n || 0 };
    now();
  }
  function now() { if (L().some(function (e) { return e && e.pending; }) && q("#remyChatMessages > .rzc-now")) { var e = pending(L()), first = !row(e.id); var root = $("remyChatMessages"), n = all("#remyChatMessages > .rzc-now")[0], w = nowRow(e, first); put(n, w.kids, false); } headWords(); }
  setInterval(function () { if (pending(L()) && onScreen() && !D.hidden) now(); }, 1000);
  _st52Show = function (v) {
    if (v.over || !v.slot || v.list !== L() || v.list.indexOf(v.slot) < 0) return;
    if (!v.slot.id) tidyList(v.list);
    v.slot.text = v.text; if (!v.kept || Date.now() - v.kept > 2000) { v.kept = Date.now(); saveChats(); }   // so a refresh finds what was written
    if (!v.step || v.step.k !== "write") { if (!v.step || v.step.k !== "check") v.step = { k: "write" }; now(); }
    if (!ST.A[v.slot.id]) startWriting(v.slot.id, function () { return v.text; }, 0); else run();
  };
  _st52Wait = function () { now(); };
  ST52.stay = false;

  // the finished answer takes the place of the one being written; what came with it (next steps, choices) is kept
  function dress(e, slot) {
    var b = TAPS.get(slot) || {}, v = ST52.live.get(slot);
    if (Array.isArray(b.next) && b.next.length) e.next = b.next.slice(0, 3).map(String);
    if (Array.isArray(b.choices) && b.choices.length) e.choices = b.choices.slice(0, 5).map(String);
    var d = (v && v.did) || { q: [], n: 0 }; if (!d.q.length && e.searched && e.searched.length) d = { q: e.searched.slice(0, 3), n: d.n };
    if (d.q.length || d.n || e.thinking) e.did = { q: d.q.slice(0, 3), n: d.n };
    return e;
  }
  var reply0 = _chatReply;
  _chatReply = function (k, l, slot, e) {
    if (k !== "remy" || !slot || !e) return reply0.apply(this, arguments);
    if (STOPPED.has(slot)) { if (e.role === "assistant" && !e.error) REST.set(STOPPED.get(slot), dress(e, slot)); return; }
    if (l.indexOf(slot) < 0) return reply0.apply(this, arguments);
    var v = ST52.live.get(slot), here = l === L();
    e.id = slot.id || newId(); e.at = Date.now(); if (slot.tap) e.tap = slot.tap; if (slot.rx) e.rx = slot.rx;   // what was tapped while it was written
    if (e.error) { e.once = slot.once; if (slot.text) e.text = slot.text; if (ST.A[e.id]) delete ST.A[e.id]; }
    else if (!e.routed) {
      dress(e, slot);
      var A = ST.A[e.id]; if (here && onScreen() && !D.hidden) { ST.A[e.id] = { text: function () { return e.content || ""; }, shown: Math.min(A ? A.shown : BACK.has(slot) ? (slot.text || "").length : 0, (e.content || "").length), done: true }; run(); } else delete ST.A[e.id];
    }
    NEXT = null;
    var r = reply0.apply(this, arguments);
    if (here && !ST.A[e.id]) { if (e.error) say(T(e.content)); setTimeout(drain, 350); }
    return r;
  };

  /* ================================================================ 4. sending */
  var submit0 = submitRemyMessage, ask0 = _rpAsk;
  _rpAsk = function (t, f) { if (!NEXT || NEXT.text !== t) NEXT = next(t, { att: f }); return ask0.apply(this, arguments); };
  function next(text, o) { var a = o.att || null; return { id: o.id || newId(), slot: newId(), text: text, quote: o.quote || null, br: o.br || null, at: Date.now(), file: a ? { name: a.name } : null, att: a ? { name: a.name, text: String(a.text || "").slice(0, 60000) } : null, voice: o.voice || null, pics: o.pics || (a && a === OWN ? pics1() : null), docs: o.docs || (a && a === OWN ? docs1() : null) }; }
  function pics1() { var p = FILES.filter(function (f) { return f.pic && f.th && f.state === "ok"; }).map(function (f) { return f.th; }); return p.length ? p : null; }
  function docs1() { var p = FILES.filter(function (f) { return !f.pic && f.state === "ok"; }).map(function (f) { return f.name; }); return p.length ? p.join(", ") : null; }
  function offline() { return navigator.onLine === false; }
  // sent now
  function go(text, o) {
    o = o || {}; var box = aiAttachedFiles.remy, own = o.att !== undefined, l0 = L(), n0 = l0.length;
    if (own) aiAttachedFiles.remy = o.att;
    NEXT = next(text, Object.assign({}, o, { att: aiAttachedFiles.remy }));
    if (NEXT.att) l0.forEach(function (e) { if (e && e.att) delete e.att; });
    followStart(NEXT.id);
    try {
      if (o.direct || o.quote) { RP.turns = []; RP.awaiting = false; _aiPassing = { to: "chat", at: Date.now() }; _submitRemyMessage316(text); }
      else submit0.call(window, text);
    } finally { if (own && box && box !== o.att) { aiAttachedFiles.remy = box; try { renderAttachmentChip("remy"); } catch (e) {} } }
    sendBtn();
    return L() !== l0 || L().length > n0;
  }
  // kept in the chat until it can go: while Ramz is answering, or with no connection
  function hold(text, o) {
    var a = o.att !== undefined ? o.att : aiAttachedFiles.remy, l = L(), e = { role: "user", content: text, wait: true, id: newId(), at: Date.now() };
    if (o.quote) e.quote = o.quote; if (o.direct) e.direct = 1; if (o.voice) e.voice = o.voice; if (a && a === OWN) { var ps = pics1(), ds = docs1(); if (ps) e.pics = ps; if (ds) e.docs = ds; }
    if (a) { e.file = { name: a.name }; e.att = { name: a.name, text: String(a.text || "").slice(0, 60000) }; if (o.att === undefined) { aiAttachedFiles.remy = null; try { renderAttachmentChip("remy"); } catch (x) {} } }
    l.push(e); try { _chatEnsure(l); } catch (x) {}
    try { _d48Keep("remyInput", ""); } catch (x) {}
    render(); try { _aiRepaint(); } catch (x) {} ST.follow = { on: true, id: null, mode: "end", still: 0 }; run(); buzz();
  }
  function drain(force) {
    var l = L(), i = -1; if (busy(l) || Object.keys(ST.A).length || offline()) return;
    for (var k = 0; k < l.length; k++) if (l[k] && l[k].wait) { i = k; break; }
    if (i < 0 || (force !== true && l[i - 1] && l[i - 1].error) || ST.edit) return;
    var e = l.splice(i, 1)[0]; go(e.content, { id: e.id, quote: e.quote, att: e.att || null, direct: e.direct, voice: e.voice, pics: e.pics, docs: e.docs });
  }
  addEventListener("online", function () { render(); setTimeout(drain, 600); });
  addEventListener("offline", function () { if (L().some(function (e) { return e && e.wait; })) render(); });
  function send(text, o) {
    text = String(text || "").trim(); if (!text) return; o = o || {};
    if (research() && !o.direct) return submit0.call(window, text);
    if (!o.quote && ST.quote) { o.quote = ST.quote; }
    ST.quote = null; bar();
    if (busy() || Object.keys(ST.A).length || offline()) return hold(text, o);
    return go(text, o);
  }
  submitRemyMessage = function (t) { return send(t); };
  sendRemyChatMessage = function () {
    try { if (VT.on) voiceStop(true); } catch (e) {}
    var ta = $("remyInput"), t = ta.value.trim();
    if (REC && REC.t0) return recStop("send");
    if (!t && !FILES.length) { if (pending(L()) && !ST.edit) stop(); return; }
    if (ST.edit) {
      if (offline()) return toast(T("You’re offline. Send it when you’re back online."));
      if (busy()) return toast(T("Ramz is still answering. Stop the answer first, or wait for it."));
      var i = find(ST.edit.id); editEnd(true); if (i >= 0) return fork(i, t);
    }
    if (FILES.some(function (f) { return f.state === "read"; })) { SEND1 = true; return toast(T("It goes when your file has been read.")); }
    if (!t && ST.voice) return ta.focus();
    if (!t && !aiAttachedFiles.remy) return toast(T("Ramz can’t read any words in this. Type your question with it."));
    if (!t) t = T(FILES.length > 1 ? "Here are my files." : "Here is my file."); var v = ST.voice; ST.voice = null; voiceBar();
    ta.value = ""; ta.style.height = "auto"; send(t, v ? { voice: v } : undefined); filesGone(); composerSync();
  };
  function composerSync() { try { $("remyInput").dispatchEvent(new Event("change")); } catch (e) {} sendBtn(); }
  handleRemyChatKeydown = function (e) {
    if (e.isComposing || e.keyCode === 229) return;                       // choosing a character in Chinese or Hindi, not sending
    var ta = $("remyInput");
    if (e.key === "ArrowUp" && !ta.value && !ST.edit && !busy()) { var l = L(); for (var i = l.length - 1; i >= 0; i--) if (l[i].role === "user" && !l[i].wait) { e.preventDefault(); return edit(l[i].id); } }
    if (e.key === "Escape" && (ST.edit || ST.quote)) { e.preventDefault(); if (ST.edit) editEnd(); else { ST.quote = null; bar(); } return; }
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendRemyChatMessage(); }
  };

  // stop: what is written so far stays, and the rest can be had later without asking again
  function stop() {
    var l = L(), s = pending(l); if (!s || s.planning) return; var v = ST52.live.get(s), A = ST.A[s.id];
    var e = { role: "assistant", id: s.id, content: A ? A.text().slice(0, A.shown).replace(/\s+\S*$/, "") : "", stopped: 1, once: s.once, at: Date.now() }; if (s.tap) e.tap = s.tap;
    if (/```/.test(e.content) && (e.content.match(/^```/gm) || []).length % 2) e.content = e.content.replace(/\n*```(?![\s\S]*```)[\s\S]*$/, "");
    if (v && v.did && (v.did.n || v.did.q.length)) e.did = { q: v.did.q.slice(0, 3), n: v.did.n };
    delete ST.A[s.id]; NEXT = null;
    try { _aiWaitStop("remy"); } catch (x) {}
    // stopped before the first word: the app would take an answer with nothing in it for one that failed
    var none = !e.content; if (none) e.content = "\u2026"; reply0.call(window, "remy", l, s, e); if (none) { e.content = ""; render(); } STOPPED.set(s, e); letGo(); buzz(); say(T("Stopped"));
    var ta = $("remyInput"); if (ta && !matchMedia("(pointer: coarse)").matches) ta.focus({ preventScroll: true });
  }
  function carry(e) {
    var i = find(e.id); if (i < 0) return; if (busy()) return toast(T("Ramz is still answering."));
    var full = REST.get(e);
    if (full) { full.id = e.id; full.at = e.at; if (e.rx) full.rx = e.rx; if (e.tap) full.tap = e.tap; L()[i] = full; ST.A[e.id] = { text: function () { return full.content || ""; }, shown: same(e.content, full.content), done: true }; followOn(i); render(); return run(); }
    if (!e.once) return again(i);
    var s = { role: "assistant", pending: true, id: e.id, once: e.once, text: e.content, at: e.at }; L()[i] = s; collect(s, e);
  }
  function same(a, b) { a = a || ""; b = b || ""; var k = 0; while (k < a.length && a[k] === b[k]) k++; return k; }
  function followOn(i) { for (var k = i; k >= 0; k--) if (L()[k].role === "user") return followStart(L()[k].id); }
  /* an answer that was being written when the page closed or the connection went: the server keeps a finished answer for
     a while, so it is collected, not asked for again */
  function collect(s, was) {
    var l = L(), t0 = Date.now(); BACK.add(s); s.t0 = t0; try { _chatWaiting("remy", l); } catch (e) {}
    if (s.text) ST.A[s.id] = { text: function () { return s.text; }, shown: s.text.length, done: false };
    render();
    (async function () {
      for (;;) {
        var r = null; try { r = await authFetch("/api/once/" + s.once, { method: "GET" }, 15000); } catch (e) { r = null; }
        if (r && r.status === 200) { var b = null; try { b = await r.json(); } catch (e) {} if (b && typeof b.reply === "string") { TAPS.set(s, b); return _chatReply("remy", l, s, made(b)); } break; }
        if ((r && r.status !== 202) || Date.now() - t0 > 170000 || (!r && offline())) break;
        await new Promise(function (k) { setTimeout(k, 2500); });
      }
      delete ST.A[s.id];
      var e = was || (s.text ? { role: "assistant", content: s.text, stopped: 1, at: s.at } : { role: "assistant", error: true, content: "This reply was interrupted. Tap Retry to ask again.", at: s.at });
      e = Object.assign({}, e, { id: s.id }); if (was || s.text) delete e.once;
      reply0.call(window, "remy", l, s, e); if (was) toast(T("The rest is no longer kept. Ask Ramz to go on."));
    })();
  }
  function made(t) {
    return { role: "assistant", content: t.reply, thinking: t.thinking || null, sources: Array.isArray(t.sources) ? t.sources.slice(0, 16) : [], searched: Array.isArray(t.searched) ? t.searched.slice(0, 5) : [], papers: Array.isArray(t.papers) ? t.papers.slice(0, 16) : [], title: t.title || null, unsourced: +t.unsourced || 0, unchecked: +t.unchecked || 0, noted: t.noted || null };
  }
  function recover() {
    var l = L(), i = l.length - 1; while (i >= 0 && l[i] && l[i].wait) i--;
    var e = l[i]; if (!e || !e.lost || !e.once || offline() || busy(l)) return;
    if (e.at && Date.now() - e.at > 45 * 6e4) return;
    var s = { role: "assistant", pending: true, id: e.id, once: e.once, text: e.text || "", at: e.at }; if (e.tap) s.tap = e.tap; l[i] = s; collect(s, null);
  }

  /* what goes to Ramz with a message: the part it is a reply to, what was tapped in his answers (a quiz's result, ticks,
     a draft as the person changed it) and how they felt about a part. Short, and only what happened. */
  function tell(e) {
    var c = String(e.content || "");
    if (kind(e) === "job") return { role: "assistant", content: "(" + jobWords(e) + ")" };
    if (e.role === "user") return { role: "user", content: (e.quote ? about(e.quote) : "") + c };
    var P = partsOf(c).parts, add = [];
    P.forEach(function (p, i) {
      var g = got(e, p.id || "");
      if (p.k === "quiz" && g.a && g.a.length) add.push("Quiz so far: " + p.qs.map(function (u, k) { return g.a[k] ? (k + 1) + " " + g.a[k] + (g.a[k] === u.a ? " right" : " wrong, the answer is " + u.a) : ""; }).filter(Boolean).join("; ") + ".");
      if (p.k === "draft" && g.text != null && g.text !== p.body) c = c.split(p.body).join(g.text);
      if (p.k === "todo" && g.on) { var r = todoRows(p, e); add.push("Ticked as done: " + (r.filter(function (x) { return x.on; }).map(function (x) { return strip(x.t); }).join("; ") || "nothing yet") + "."); }
      var x = e.rx && RXI[e.rx["p" + i]]; if (x) add.push("They marked “" + plainPart(p, e).replace(/\s+/g, " ").slice(0, 60) + "” as: " + x[2].toLowerCase() + ".");
    });
    return { role: "assistant", content: c + (add.length ? "\n\n(" + add.join(" ") + ")" : "") };
  }
  function about(qt) { return "About this part of your answer: “" + qt.text.slice(0, 600) + "”\n\n"; }
  var once0 = _once49Key; _once49Key = function (fp) { var k = once0.apply(this, arguments); if (KEYFOR) KEYFOR.once = k; return k; };
  var fetch0 = authFetch;
  authFetch = function (u, o) {
    if (JB && o && o.method === "POST" && typeof o.body === "string" && MAKE[String(u).split("?")[0]]) { var jp = jobStart(String(u).split("?")[0], o, arguments, this); if (jp) return jp; }
    if (String(u).split("?")[0] !== "/api/sage" || !o || typeof o.body !== "string") return fetch0.apply(this, arguments);
    var l = L(), slot = pending(l), b = null; try { b = JSON.parse(o.body); } catch (e) {}
    if (!slot || !b || typeof b !== "object") return fetch0.apply(this, arguments);
    var i = l.indexOf(slot) - 1, me = l[i], held = l.filter(function (e) { return e && e.wait; }), a = [].slice.call(arguments), p;
    b.live = 1;
    if (me && me.role === "user" && me.content === b.message) {
      if (me.quote) b.message = about(me.quote) + b.message;
      b.history = l.slice(0, i).filter(function (e) { return e && !e.pending && !e.error && !e.wait && (e.content || "").trim(); }).map(tell);
    }
    a[1] = Object.assign({}, o, { body: JSON.stringify(b) });
    held.forEach(function (e) { l.splice(l.indexOf(e), 1); }); KEYFOR = slot;   // the app looks for the answer's place at the end of the chat
    try { p = fetch0.apply(this, a); } finally { KEYFOR = null; held.forEach(function (e) { l.push(e); }); }
    var v = ST52.live.get(slot); if (v) { v.t0 = Date.now(); if (me && me.file) v.file = me.file.name; }
    saveChats();
    return p.then(function (r) { if (r && r.ok) mark(slot, 1); if (!r || !r.ok) return r; return r.clone().json().then(function (j) { TAPS.set(slot, j || {}); return r; }, function () { return r; }); });
  };
  // the messages that wait are lifted off while the planner puts its own answer in (it takes the last two away first)
  var wstop0 = _aiWaitStop;
  _aiWaitStop = function (k) { if (k === "remy" && RP.busy) { var l = L(), w = l.filter(function (e) { return e && e.wait; }); if (w.length) { w.forEach(function (e) { l.splice(l.indexOf(e), 1); }); setTimeout(function () { w.forEach(function (e) { if (l.indexOf(e) < 0) l.push(e); }); if (l === L()) render(); }, 0); } } return wstop0.apply(this, arguments); };

  /* ---- another try, and the versions kept ---- */
  function lift(l, i) { var t = l.splice(i), w = t.filter(function (e) { return e.wait; }); return [t.filter(function (e) { return !e.wait; }), w]; }
  function fork(i, text) {
    var l = L(), e = l[i], br = e.br || { i: 0, v: [null] }, r = lift(l, i), t = r[0]; t[0] = Object.assign({}, e); delete t[0].br;
    br.v[br.i] = t; br.v.push(null); br.i = br.v.length - 1;
    var ok = go(text, { br: br, quote: e.quote, att: e.att || null, direct: true });
    if (!ok) { br.v.pop(); br.i = br.v.length - 1; t[0].br = br.v.length > 1 ? br : undefined; br.v[br.i] = null; t.forEach(function (x) { l.push(x); }); }
    r[1].forEach(function (x) { l.push(x); }); render();
  }
  function version(id, d) {
    var l = L(), i = find(id), e = l[i]; if (!e || !e.br) return; if (busy(l)) return toast(T("Ramz is still answering."));
    var br = e.br, j = br.i + d; if (j < 0 || j >= br.v.length || !br.v[j]) return;
    var r = lift(l, i); r[0][0] = Object.assign({}, r[0][0]); delete r[0][0].br; br.v[br.i] = r[0];
    var t = br.v[j]; br.v[j] = null; br.i = j; t[0] = Object.assign({}, t[0], { br: br });
    t.concat(r[1]).forEach(function (x) { l.push(x); }); render(); buzz();
    var n = row(t[0].id), b = n && q('[data-rz="ver:' + d + '"]:not([disabled]), .rzc-vb:not([disabled])', n); if (b) b.focus({ preventScroll: true });
  }
  function again(i) { for (var k = i; k >= 0; k--) if (L()[k].role === "user") { if (offline()) return toast(T("You’re offline. Send it when you’re back online.")); if (busy()) return toast(T("Ramz is still answering.")); return fork(k, L()[k].content); } }
  retryRemyMessage = function (i) {
    var l = L(), me = l[i - 1]; if (!me || me.role !== "user") return; if (offline()) return toast(T("You’re offline. Send it when you’re back online.")); if (busy()) return;
    var w = l.filter(function (e) { return e.wait; }); l.splice(i - 1, 2);
    go(me.content, { id: me.id, quote: me.quote, att: me.att || null, br: me.br, direct: !!(me.quote || me.br) }); if (w.length) render();
  };
  function edit(id) {
    var i = find(id), e = L()[i], ta = $("remyInput"); if (!e || e.role !== "user") return;
    ST.quote = null; ST.edit = { id: id, was: ta.value }; ta.value = e.content; try { autoGrowRemyInput(ta); } catch (x) {}
    bar(); render(); composerSync(); ta.focus(); try { ta.setSelectionRange(ta.value.length, ta.value.length); } catch (x) {}
  }
  function editEnd(sent) { var ta = $("remyInput"), w = ST.edit; ST.edit = null; if (!w) return; ta.value = w.was || ""; try { autoGrowRemyInput(ta); _d48Keep("remyInput", ta.value); } catch (x) {} bar(); if (!sent) render(); composerSync(); ta.focus({ preventScroll: true }); }

  // above the box: what the next message is a reply to, or which message is being changed
  function bar() {
    var c = $("aiComposer"), b = $("rzcBar"), on = ST.edit ? "edit" : ST.quote ? "quote" : ""; if (!c) return;
    if (!on) { if (b) { b.remove(); sendBtn(); } return; }
    if (!b) { b = D.createElement("div"); b.id = "rzcBar"; b.className = "rzc-bar"; b.setAttribute("translate", "no"); if ($("rzcField")) $("rzcField").insertBefore(b, $("rzcField").firstChild); else c.insertBefore(b, q(".ai-box", c)); b.addEventListener("click", function (e) { if (e.target.closest("[data-bar]")) { if (ST.edit) editEnd(); else { ST.quote = null; bar(); $("remyInput").focus({ preventScroll: true }); } } }); }
    var h = svg(ST.edit ? I.edit : I.reply) + '<span class="rzc-bar-t">' + esc(ST.edit ? T("Changing your message") : ST.quote.text) + '</span><button type="button" class="rzc-i" data-bar="x" aria-label="' + esc(T(ST.edit ? "Leave it as it was" : "Don’t reply to this part")) + '">' + svg(I.x) + "</button>";
    if (b._h !== h) { b._h = h; b.innerHTML = h; } sendBtn();
  }

  /* ================================================================ 4b. what Ramz makes: a quiz, slides, a sheet, a map
     One card in the chat from the first moment to the last. It says "Making it" only while the server is making it, and
     always ends as the finished thing with Open, or as what went wrong with Try again. The person stays in the chat;
     after a refresh the finished thing is collected (the server keeps it a while), never made or paid for twice. */
  var MAKE = { "/api/quiz/generate": "quiz", "/api/study-notes": "summarize", "/api/summarize": "summarize", "/api/slides/draft": "deck" };
  var KINDS = { slides: "Slides from your notes", sheet: "Revision sheet", map: "Mind map", questions: "Exam questions", terms: "Key terms" };
  var MADE = {
    quiz: ["Practice quiz", '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.500 0 0 1 4.6 1.3c0 1.7-2.1 2-2.1 3.4M12 17h.01"/>'], deck: ["Slides", '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 9h6M7 12h9"/>'],
    summarize: ["Slides from your notes", '<path d="M5 6h14M5 11h14M5 16h9"/>'], write: ["Research writing", I.book], cite: ["Write", I.pen], word: ["Write", I.pen], convert: ["Convert", '<path d="M17 3l4 4-4 4"/><path d="M3 11V9a2 2 0 0 1 2-2h16"/><path d="M7 21l-4-4 4-4"/><path d="M21 13v2a2 2 0 0 1-2 2H3"/>'],
    pdf: ["PDF tools", I.file], scan: ["Scan", '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M4 12h16"/>'], studio: ["Slide Studio", '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>'],
    meeting: ["Meetings", '<rect x="3" y="6" width="12" height="12" rx="2.5"/><path d="M15 10.500l6-3.500v10l-6-3.500z"/>'], focus: ["Focus timer", I.clock], research: ["Research", '<circle cx="10.500" cy="10.500" r="6.500"/><path d="M15.500 15.500L21 21"/>']
  };
  var JB = null, RUN = new Set(), BODY = new WeakMap(), HERE = { quiz: 1, deck: 1, summarize: 1 };
  // an older chat holds only a line of words for it ("Ramz is making a practice quiz."): which tool it meant
  function toolOf(e) {
    if (e.job) return e.job.tool; if (e.plan) return e.plan.tool;
    var s = String(e.content || ""), m = /(practice quiz)|(slide deck on|slides on a topic|make slides)|(slides from|revision sheet|mind map|exam questions|key terms|smart summari|summarise)|(research writing)|(convert)|(opened research)|(manual research)/i.exec(s);
    return m ? m[1] ? "quiz" : m[2] ? "deck" : m[3] ? "summarize" : m[4] ? "write" : m[5] ? "convert" : m[6] ? "research" : "cite" : "";
  }
  function kindOf(e) { var j = e.job, k = (j && j.kind) || (e.plan && e.plan.params && e.plan.params.kind); if (!k) for (var x in KINDS) if (x !== "slides" && String(e.content || "").toLowerCase().indexOf(KINDS[x].toLowerCase()) >= 0) k = x; return k; }
  function jobName(e) { var t = toolOf(e), k = kindOf(e); return t === "summarize" ? KINDS[k] || KINDS.slides : (MADE[t] || ["Ramz"])[0]; }
  function jobCount(j) { return j.n ? T(j.tool === "quiz" ? (j.n === 1 ? "1 question" : "{n} questions") : j.n === 1 ? "1 slide" : "{n} slides", { n: j.n }) : ""; }
  // the words kept with the chat, for Ramz's memory of it and for a copy of the chat
  function jobWords(e) { var j = e.job || {}, n = jobName(e), t = j.title ? ": " + j.title : ""; return j.state === "ready" ? n + t + (j.n ? " (" + j.n + (j.tool === "quiz" ? " questions)" : " slides)") : "") : j.state === "no" ? n + ": it could not be made. " + (j.why || "") : n + t; }
  function owner(j) { return L().filter(function (e) { return e && e.job === j; })[0]; }
  function jobSet(j, o) { Object.assign(j, o); var e = owner(j); if (e) { e.content = jobWords(e); render(); } else saveChats(); if (o.state === "ready") { say(T("Ready") + ". " + T(e ? jobName(e) : "")); buzz("success"); } if (o.state === "no") say(T(j.why || "")); }

  function jobRow(e, i) {
    var t = toolOf(e), M = MADE[t], j = e.job || {}, name = T(jobName(e)), title = j.title || (e.plan && e.plan.title) || j.ask || "", s = j.state, w = "";
    if (!M) return { key: e.id, cls: "rzc-note routed", attrs: { "data-rk": e.id, "data-kind": "job", role: "status" }, html: esc(T(e.content)) };
    if (title && (T(title) === name || title.toLowerCase() === jobName(e).toLowerCase())) title = "";
    var k = [{ key: "h", cls: "rzc-jh", html: '<span class="rzc-ji">' + svg(M[1]) + "</span><div><p class=\"rzc-jn\">" + esc(name) + "</p>" + (title ? '<p class="rzc-js">' + esc(title) + "</p>" : "") + "</div>" }];
    if (s === "work") k.push({ key: "w", cls: "rzc-now-l rzc-jw", attrs: { role: "status" }, html: '<span class="rzc-star" aria-hidden="true">' + svg(I.star) + '</span><span class="rzc-now-w">' + esc(T("Making it")) + "</span>" }, { key: "p", cls: "rzc-ph", attrs: { "aria-hidden": "true" }, html: "<i></i><i></i>" });
    if (s === "no") k.push({ key: "e", cls: "rzc-je", attrs: { role: "alert" }, html: "<p>" + esc(T(j.why || "Something went wrong")) + "</p>" });
    if (s === "ready") w = '<span class="rzc-jr">' + svg(I.tick) + esc(jobCount(j) || T("Ready")) + "</span>";
    if (s !== "work") k.push({ key: "b", cls: "rzc-row rzc-jb", html: (s === "no" ? (j.lim ? '<button type="button" class="rzc-b2 rzc-b1" onclick="switchTab(\'pricing\')">' + esc(T("See Scholar")) + "</button>" : again1(j) ? tbtn("job-again", I.again, T("Try again"), "rzc-b1") : "") + tbtn("open", I.grow, T("Open")) : tbtn("open", I.grow, T("Open"), "rzc-b1")) + w });
    return { key: e.id, cls: "rzc-job rzc-j-" + (s || "go"), attrs: { "data-rk": e.id, "data-kind": "job", translate: "no" }, kids: k };
  }
  // what a plan offers once it is made
  function jobNext(e) {
    var n = e.plan && (e.plan.next || []).slice(0, 4), s = e.job && e.job.state; if (!n || !n.length || s === "work" || s === "no") return null;
    return { key: e.id + "n", cls: "remy-followups rzc-next", attrs: { role: "group", "aria-label": T("Next steps"), "data-x93": "1", "data-of": e.id, translate: "no" }, html: n.map(function (x, k) { return tbtn("pnext:" + k, "", T(x), "intent-chip rzc-chip"); }).join("") };
  }

  /* ---- handed over: the tool's own code makes it, with the chat still on the screen ---- */
  function handed(tool, kind, ask, fn, find1) {
    var j = JB = { tool: tool, kind: kind || "", state: "go", at: Date.now(), ask: String(ask || "").replace(/\s+/g, " ").trim().slice(0, 90) }, open0 = openAITool;
    if (HERE[tool]) openAITool = function (t) { if (t !== tool) return open0.apply(this, arguments); };
    try { return fn(); } finally { openAITool = open0; var e = find1(); if (e) { e.job = j; e.content = jobWords(e); try { _aiPaint(); } catch (x) {} render(); } }
  }
  var hand0 = aiHandOver;
  aiHandOver = function (from, t, text) {
    var self = this, a = arguments; if (from !== "chat" || !t || t.to === "chat") return hand0.apply(self, a);
    return handed(t.to, t.kind, text, function () { return hand0.apply(self, a); }, function () { for (var l = L(), i = l.length - 1; i >= 0; i--) if (l[i] && l[i].routed && !l[i].job) return l[i]; return null; });
  };
  var go0 = remyPlanGo;
  remyPlanGo = function (i) {
    var e = L()[i], self = this, a = arguments, p = e && e.plan; if (!p || p.state !== "open" || (p.scholar && !_schOk())) return go0.apply(self, a);
    return handed(p.tool, p.params && p.params.kind, "", function () { return go0.apply(self, a); }, function () { var l = L(); if (p.tool === "cite") for (var k = l.length - 1; k >= 0; k--) if (l[k] && l[k].routed && !l[k].job) { l.splice(k, 1); break; } return p.state === "done" ? e : null; });
  };
  // the deck waits on its card instead of opening over what the person is doing
  var drafted0 = studioOpenDrafted;
  studioOpenDrafted = function (d, names) { var j = d && DECK; if (!j) return drafted0.apply(this, arguments); DECK = null; j.res = d; j.names = names || []; saveChats(); return null; };
  var DECK = null;

  function jobStart(path, o, a, self) {
    var j = JB; if (!j || j.tool !== MAKE[path] || j.state !== "go" || Date.now() - j.at > 60000) return null; JB = null;
    return jobRun(j, path, o.body, function () { return fetch0.apply(self, a); }, function (d) { theirs(j, d); });
  }
  // follows one request to its end, whoever asked for it
  function jobRun(j, path, body, ask, land) {
    var p; RUN.add(j); j.path = path; BODY.set(j, body); if (body.length < 24000) j.body = body; KEYFOR = j;
    try { p = ask(); } finally { KEYFOR = null; } jobSet(j, { state: "work", t0: Date.now(), why: "", lim: 0 });
    return p.then(function (r) { return r.clone().json().catch(function () { return {}; }).then(function (d) { RUN.delete(j); if (!r.ok || !(d.questions || d.deck || d.slides || d.notes)) no(j, d.error, r.status); else { if (j.tool === "deck") DECK = j; ready(j, d, land); } return r; }); },
      function (x) { RUN.delete(j); no(j, navigator.onLine === false ? "No internet connection." : x && x.message && !/fetch|network|load failed/i.test(x.message) ? x.message : "The connection dropped before Ramz finished. Please try again."); throw x; });
  }
  function no(j, why, code) { jobSet(j, { state: "no", why: why || "Something went wrong", lim: code === 402 ? 1 : 0 }); }
  function ready(j, d, land) { var k = d.deck, t = d.title || (k && ((k.title_slide || {}).main || k.filename)) || j.title || ""; delete j.body; land(d); jobSet(j, { state: "ready", title: String(t).replace(/\.pptx$/i, "").slice(0, 140), n: d.questions ? d.questions.length : k ? (k.slides || []).length + 1 : d.slides ? d.slides.length : 0 }); }
  // the tool's own code keeps the finished thing a moment later: its place is noted, so Open finds that very one
  function theirs(j, d) {
    var n = 0; (function look() {
      if (j.tool === "quiz") { var z = quizGeneratedData; if (z && z.id && z.questions && z.questions.length === d.questions.length && JSON.stringify(z.questions[0]) === JSON.stringify(d.questions[0])) j.kept = z.id; }
      else if (j.tool === "summarize") { var w = d.slides ? summarySlidesData === d.slides || (summarySlidesData && summarySlidesData.length && JSON.stringify(summarySlidesData[0]) === JSON.stringify(d.slides[0])) : typeof notesData !== "undefined" && notesData && notesData.notes === d.notes, id = K57.cur[d.slides ? "slides" : "notes"]; if (w && id) j.kept = id; }
      else return; if (j.kept) saveChats(); else if (++n < 40) setTimeout(look, 250);
    })();
  }
  // made again from the card, or collected after a refresh: kept where the tool keeps its own
  function ours(j) {
    return function (d) {
      if (j.tool === "deck") { DECK = null; j.res = d; j.names = j.names || []; return; }
      if (j.tool === "quiz") { var b = {}; try { b = JSON.parse(BODY.get(j) || j.body || "{}"); } catch (e) {} var z = { questions: d.questions || [], title: d.title || "Practice Quiz", audience: d.audience || b.audience || "student", style: d.question_style || b.question_style || "mixed", id: "q" + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), created: Date.now(), used: Date.now(), attempts: [], best: null, lastMissed: [], cards: [], fromSaved: false }; j.kept = z.id; _part("study").then(function () { _quizPut(z, true); }, function () {}); return; }
      var id = _k57Id("s"), notes = { kind: d.kind || j.kind, name: d.name || KINDS[j.kind] || "", title: d.title || "", notes: String(d.notes || "") }; j.kept = id;
      if (d.slides) _k57Put({ id: id, type: "summary", kind: "slides", title: String(d.title || "Slides").slice(0, 160), sub: "Slides · " + d.slides.length + " slides", at: Date.now() }, { v: 1, title: d.title || "", slides: d.slides, src: "", resp: null });
      else _k57Put({ id: id, type: "summary", kind: notes.kind, title: String(notes.title || notes.name).slice(0, 160), sub: notes.name, at: Date.now() }, { v: 1, notes: notes, src: "" });
    };
  }
  function again1(j) { return !!(BODY.get(j) || j.body) && !!j.path; }
  function jobAgain(j) {
    if (offline()) return toast(T("No internet connection.")); var b = BODY.get(j) || j.body; if (!b || RUN.has(j)) return;
    jobRun(j, j.path, b, function () { return fetch0(j.path, { method: "POST", headers: { "Content-Type": "application/json" }, body: b }, 300000); }, ours(j)).catch(function () {});
  }
  // a refresh came while it was being made: the server finishes it and keeps it a while
  async function jobsBack() {
    var l = L(), w = l.filter(function (e) { return e && e.job && e.job.state === "work" && !RUN.has(e.job); });
    for (var i = 0; i < w.length; i++) (async function (j) {
      RUN.add(j); var t = Date.now(), lost = "This stopped before it was finished.";
      try {
        if (j.tool === "write") return;
        while (j.once && !offline() && Date.now() - t < 240000) {
          var r = null; try { r = await authFetch("/api/once/" + j.once, { method: "GET" }, 15000); } catch (e) { r = null; }
          if (r && r.status === 202) { await new Promise(function (ok) { setTimeout(ok, 2500); }); continue; }
          if (r && r.ok) { var d = await r.json().catch(function () { return null; }); if (d && (d.questions || d.deck || d.slides || d.notes)) return ready(j, d, ours(j)); }
          break;
        }
        if (offline()) return; no(j, lost);
      } finally { RUN.delete(j); }
    })(w[i].job);
  }

  /* ---- opened from its card ---- */
  // a quiz from before it had its own card: found among the kept ones by the words that asked for it
  function oldQuiz(e) {
    return _part("study").then(function () { return _quizList(); }).then(function (all1) {
      var l = L(), i = l.indexOf(e), ask = ""; for (var k = i - 1; k >= 0 && k > i - 4; k--) if (l[k].role === "user") { ask = l[k].content; break; }
      var skip = /^(what|when|where|which|about|with|from|make|quiz|quizzes|practice|test|questions?|please|that|this|your|give|some)$/i, ws = function (t) { return String(t || "").toLowerCase().split(/[^0-9a-z\u00c0-\uffff]+/).filter(function (w) { return w.length > 3 && !skip.test(w); }).map(function (w) { return w.slice(0, 6); }); }, a = ws(ask), best = null, n = 0;
      (all1 || []).forEach(function (z) { var t = ws(z.title), c = a.filter(function (w) { return t.indexOf(w) >= 0; }).length; if (c > n || (c && c === n && (z.created || 0) > (best.created || 0))) { best = z; n = c; } }); return best && best.id;
    }).catch(function () { return null; });
  }
  function jobOpen(e) {
    var t = toolOf(e), j = e.job || {}, k = kindOf(e), gone = function () { toast(T("That couldn’t be opened. Check your connection and try again.")); };
    if (t === "quiz") return j.kept ? _part("study").then(function () { quizOpen(j.kept); }, gone) : (j.state === "work" ? openAITool("quiz") : oldQuiz(e).then(function (id) { if (id) { j.kept = id; saveChats(); return quizOpen(id); } openAITool("quiz"); setTimeout(function () { if (!_aiShown("quizOutput") && !_aiShown("quizStatus")) openQuizzes(); }, 200); }, gone));
    if (t === "summarize") return j.kept ? k57Open(j.kept) : (openAITool("summarize"), k && setSumKind(k));
    if (t === "deck") { if (j.key) return aiDeckOpen(j.key); if (!j.res) return openAITool("deck"); return Promise.resolve(drafted0(j.res, j.names)).then(function (r) { if (r && r.key) { j.key = r.key; delete j.res; _aiDecks.unshift(r); _aiDecks = _aiDecks.slice(0, 6); try { _aiDecksRender(); } catch (x) {} saveChats(); } }, gone); }
    if (t === "research") { switchTab("research"); if (!RS.busy && !RS.cur) { rsShow("ask"); var a = $("rsQ"), i = find(e.id), m = i > 0 && L()[i - 1]; if (a && !a.value && m && m.role === "user") { a.value = m.content.slice(0, 400); rsQChanged(); } } return; }
    if (t === "write") return openAITool("write"); if (t === "convert") return switchTab("convert"); if (t === "pdf") return openPdfTools(); if (t === "scan") return openScan(); if (t === "studio") return openSlideStudio();
    if (t === "meeting") return switchTab("meet"); if (t === "focus") return openMusic(); if (t === "cite" || t === "word") return openWordEditor();
  }

  /* ================================================================ 4c. the screen: the chat fills it, over a background that stays still
     Only the messages scroll; the page behind them has nothing to scroll. A few round buttons and Ramz's name float over
     the messages, and so does the box to write in, which rises with the phone's keyboard. Ramz's other pages (quiz, slides,
     summary, writing) stand on the same screen: each scrolls in its own panel, and only when it is taller than the screen.
     (html.rzc-stage: one of Ramz's pages is on the screen; html.rzc-chat: it is the chat.) */
  var SG = { on: false, chat: false, sheet: false, h: 0 };
  I.cam = '<path d="M4 8.500A1.500 1.500 0 0 1 5.500 7h2.300l1.400-2.200h5.600L16.200 7h2.300A1.500 1.500 0 0 1 20 8.500v9a1.500 1.500 0 0 1-1.500 1.500h-13A1.500 1.500 0 0 1 4 17.500z"/><circle cx="12" cy="12.800" r="3.400"/>';
  I.photo = '<rect x="3.500" y="5" width="17" height="14" rx="3"/><circle cx="9" cy="10" r="1.700"/><path d="M4 17l5-4.500 3.500 3 3-2.500 4.500 4"/>';
  I.mic = '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0"/><path d="M12 18v3"/>';
  I.play = '<path d="M7.500 5v14l11.500-7z" fill="currentColor"/>'; I.pause = '<path d="M8 5.500v13M16 5.500v13" stroke-width="3.600"/>';
  I.bin = '<path d="M5 7h14M10 7V4.500h4V7M7 7l.8 12.500h8.400L17 7M10.500 11v5M13.500 11v5"/>'; I.tick2 = '<path d="M2.500 12.800l4 4L14.500 8"/><path d="M11.500 15.800l1 1L20.500 8"/>'; I.bg = '<rect x="3.500" y="4" width="17" height="16" rx="3"/><path d="M4 15l4.500-4 4 3.500 2.500-2 5 4.500"/><circle cx="15.500" cy="8.500" r="1.300"/>';
  // the page of Ramz's that is on the screen
  function panel() { var s = $("screen-ai"), o = s && s.classList.contains("active") && ["aiQuizPanel", "aiDeckPanel", "aiCitePanel"].map($).filter(function (n) { return n && n.style.display === "block"; })[0]; return o || (s && s.classList.contains("active") && shown1("aiRemyPanel") ? $("aiRemyPanel") : null); }
  function sc() { return SG.on ? panel() : null; }
  function zoom() { try { return _x76Zoom(); } catch (e) { return 1; } }
  function yNow() { var s = sc(); return s ? s.scrollTop : scrollY; }
  function yMax() { var s = sc(); return s ? s.scrollHeight - s.clientHeight : H.scrollHeight - innerHeight; }
  function yTo(y) { var s = sc(); if (s) s.scrollTop = y; else goTo0.call(window, 0, y); }
  // how far a row is from the top of what scrolls, in what scrolls' own measure
  function yOf(n) { var s = sc(), r = n.getBoundingClientRect(); return s ? (r.top - s.getBoundingClientRect().top) / zoom() + s.scrollTop : r.top + scrollY; }
  function headH() { var h = q("#screen-ai .ai-top"); if (SG.on && H.classList.contains("rzc-tiny")) return 6; return h ? (SG.on ? h.offsetHeight + h.offsetTop : Math.max(0, h.getBoundingClientRect().bottom)) : 0; }
  function headBottom() { var h = q("#screen-ai .ai-top"); return h ? h.getBoundingClientRect().bottom : 0; }
  function shown1(id) { var n = $(id); return !!n && n.style.display !== "none"; }
  function vview() { var v = window.rzcView || window.visualViewport; return v && !(v.scale > 1.05) ? { h: v.height, t: v.offsetTop } : { h: innerHeight, t: 0 }; }
  // an iPhone that opens the app from its icon can give the page less than the screen: as much as its clock takes is left over at the foot. The picture goes on there
  function footGap() {
    if (!(navigator.standalone === true)) return 0; var up = innerHeight >= innerWidth, all1 = up ? Math.max(screen.height, screen.width) : Math.min(screen.height, screen.width), g = all1 - innerHeight; if (g < 16 || g > 80) return 0;
    var p = $("rzcSafe"); if (!p) { p = D.createElement("div"); p.id = "rzcSafe"; p.setAttribute("aria-hidden", "true"); D.body.appendChild(p); } return p.offsetHeight && Math.abs(p.offsetHeight - g) < 6 ? g : 0;
  }
  // a measure is written only where it is read, and only when it changed: on <html> or the whole page it would have every message styled again
  window.rzcOwn = function () { return !!panel(); }; window.rzcStage = function () { stage(); };
  function setv(n, k, x) { if (n && n.style.getPropertyValue(k) !== x) n.style.setProperty(k, x); }
  function pageTop() { (D.scrollingElement || H).scrollTop = 0; var s = $("screen-ai"); if (s) s.scrollTop = 0; }
  // the app measures how much room its writing box leaves, for pages that scroll as a whole: here only what sits above the box needs to know
  if (typeof _aiDock === "function") { var dock0 = _aiDock; _aiDock = function () { if (!panel()) return dock0.apply(this, arguments); var c = $("aiComposer"), b = c && c.offsetHeight; if (b) setv(H, "--ai-dock", b + "px"); }; }
  if (typeof _aiFloor === "function") { var floor0 = _aiFloor; _aiFloor = function () { if (!panel()) return floor0.apply(this, arguments); }; }
  // the box grows with its words by itself where the browser can do that: measuring it on every letter had the whole page styled again
  if (window.CSS && CSS.supports && CSS.supports("field-sizing", "content") && typeof autoGrowRemyInput === "function") { var grow0 = autoGrowRemyInput; autoGrowRemyInput = function (n) { if (!SG.on || !n || n.id !== "remyInput") return grow0.apply(this, arguments); if (n.style.height) n.style.height = ""; }; }
  // the app's own "scroll to the end" means the end of the messages; any other place on the page means nothing here
  var goTo0 = window.scrollTo;
  window.scrollTo = function (a, b) { if (!SG.on) return goTo0.apply(window, arguments); var y = a && typeof a === "object" ? a.top : b; if (y > 0 && y >= H.scrollHeight - 2) yTo(yMax()); else if (!SG.chat && y >= 0) yTo(y); };
  function ramz() { var s = $("screen-ai"); return !!s && !!$("aiRemyPanel") && s.classList.contains("active") && shown1("aiRemyPanel") && shown1("remyChatView"); }
  // opening the chat changes the page in many small steps: the first is followed at once, the rest together, once a frame
  // the words in the empty box are whole on every width and in every language: a shorter hint where the usual one would be cut
  var HINTS = { remyInput: ["Ask Ramz anything", "Ask Ramz", "Ramz"], quizInput: ["Paste notes or type a topic", "Notes or a topic", "A topic"], deckInput: ["Your topic, in a few words", "Your topic"], summarizeInput: ["Paste your notes", "Your notes"], citeInput: ["Ask for a draft, or paste your work", "Ask for a draft", "Your work"] }, HINTK = null, hintW = 0;
  function hint() {
    if (!SG.on || (SG.chat && ST.voice)) return; var t = $(toolNow().box), h = t && HINTS[t.id]; if (!h || !t.clientWidth) return; hintW = innerWidth;
    var p = t.getAttribute("placeholder") || "", l = h.map(function (x) { return T(x); }); if (l.indexOf(p) < 0 && h.indexOf(p) < 0 && p !== t._hint && !(window.x95 && p === x95.t(h[0]))) return;
    var c = getComputedStyle(t), w = t.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight); HINTK = HINTK || D.createElement("canvas").getContext("2d"); HINTK.font = c.font;
    for (var i = 0; i < l.length - 1 && HINTK.measureText(l[i]).width > w - 1; i++); t._hint = l[i]; if (p !== l[i]) t.setAttribute("placeholder", l[i]);
  }
  // where the box can't grow with its words by itself, the app's own measuring is done again now that the box has its width
  function grow1() { var t = $(toolNow().box); if (t) try { _aiGrow(t); } catch (e) {} }
  function stageSoon() { if (SG.q) return; if (panel() !== SG.p || ramz() !== SG.chat || performance.now() - (SG.at || 0) > 60) return stage(); SG.q = requestAnimationFrame(function () { SG.q = 0; stage(); }); }
  function stage() {
    var s = $("screen-ai"), p = $("aiRemyPanel"); if (!s || !p) return; SG.at = performance.now();
    var pn = panel(), on = !!pn, chat = ramz();
    if (pn !== SG.p || chat !== SG.chat) {
      SG.p = pn; SG.on = on; SG.chat = chat; H.classList.toggle("rzc-stage", on); H.classList.toggle("rzc-chat", chat);
      if (on) { bgDraw(); field(); pageTop(); sheet(false); SG.h = 0; SG.in = chat ? Date.now() : 0; sendBtn(); hintW = 0; if (!chat) grow1(); } else { sheet(false); ["top", "left", "width", "height"].forEach(function (k) { s.style.removeProperty(k); }); }
    }
    if (!on) return;
    var z = zoom(), v = vview(), bar = q("header.topbar"), br = bar && bar.getClientRects().length && getComputedStyle(bar).visibility !== "hidden" ? bar.getBoundingClientRect() : null, main = $("x94Main") || s.parentNode, low = Math.max(innerHeight, H.clientHeight) < 520, over = !low && H.classList.contains("x96-railable"), wide = !low && H.classList.contains("x96-rail"), mr = main.getBoundingClientRect();
    var top = v.t + (br && br.bottom > 0 && over ? br.bottom : 0), left = wide ? Math.max(0, mr.left) : 0, right = wide && rtl() ? mr.right : innerWidth, w = (wide && rtl() ? right : innerWidth) - (wide && rtl() ? 0 : left);
    var set = function (k, x) { x = Math.round(x / z * 100) / 100 + "px"; if (s.style[k] !== x) s.style[k] = x; };
    set("top", top); set("left", wide && rtl() ? 0 : left); set("width", w); set("height", v.h + v.t - top);
    // (on an iPhone the window's own height gets shorter with the keyboard; the page's, clientHeight, doesn't)
    // the phone's keyboard is up: what is left of the screen is the chat's. A phone held sideways has no room for the app's bar and list, nor, with the keyboard, for the buttons at the top
    var kb = Math.max(innerHeight, H.clientHeight) - v.h > 120, gap = kb ? 0 : footGap(); setv($("rzcBg"), "--rzc-full", Math.round((Math.max(innerHeight, H.clientHeight, v.h) + footGap()) / z) + "px"); setv($("aiComposer"), "--rzc-gap", gap + "px"); setv($("rzcField"), "--rzc-vis", Math.round((v.h + v.t - top) / z) + "px");
    H.classList.toggle("rzc-kb", kb); H.classList.toggle("rzc-low", low); H.classList.toggle("rzc-tiny", v.h < 270);
    if (scrollY && !(D.activeElement && /^(TEXTAREA|INPUT)$/.test(D.activeElement.tagName))) pageTop();
    if (hintW !== innerWidth) hint();
    sizes(); if (!chat) return; if (SG.far) farSoon(); else far();
  }
  // a long chat opens and types quickly on a slow phone, because messages far above the newest are not drawn until they are near. Each keeps its
  // exact height meanwhile, so nothing moves on the way up. Not on an iPhone, where it could not be tried on a real one
  var WEBKIT = /AppleWebKit/.test(navigator.userAgent) && !/Chrome\/|Chromium|Android|Edg\//.test(navigator.userAgent), FAROK = !WEBKIT && !!(window.CSS && CSS.supports && CSS.supports("content-visibility", "auto") && CSS.supports("overflow-anchor", "auto")), farT = 0, farO = FAROK && window.ResizeObserver ? new ResizeObserver(function (l) { l.forEach(function (e) { var n = e.target, h = e.contentRect.height + "px"; if (h !== "0px" && n.classList.contains("rzc-far") && n._far !== h && n.checkVisibility && n.checkVisibility({ contentVisibilityAuto: true })) farSet(n, h); }); }) : null;
  function farSet(n, h) { n._far = h; n.style.containIntrinsicBlockSize = h; }
  function far() {
    clearTimeout(farT); farT = 0; var m = $("remyChatMessages"); if (!farO || !SG.chat || !m) return; var k = [].slice.call(m.children), n = k.length - 13, key = [m.clientWidth, zoom(), H.lang, getComputedStyle(m).fontSize, getComputedStyle(H).fontSize].join();
    if (key !== SG.far) { SG.far = key; k.forEach(function (x) { if (x._far) { x.classList.remove("rzc-far"); x.style.containIntrinsicBlockSize = ""; x._far = null; } }); }
    k.slice(0, Math.max(0, n)).filter(function (x) { return !x.classList.contains("rzc-far"); }).map(function (x) { var c = getComputedStyle(x), h = x.getBoundingClientRect().height / zoom() - ["paddingTop", "paddingBottom", "borderTopWidth", "borderBottomWidth"].reduce(function (a, b) { return a + (parseFloat(c[b]) || 0); }, 0); return [x, h]; }).forEach(function (x) { if (x[1] < 1) return; farSet(x[0], Math.round(x[1] * 100) / 100 + "px"); x[0].classList.add("rzc-far"); farO.observe(x[0]); });
    k.slice(Math.max(0, n)).forEach(function (x) { if (x._far) { x.classList.remove("rzc-far"); x.style.containIntrinsicBlockSize = ""; x._far = null; farO.unobserve(x); } });
  }
  function farSoon() { if (farO && SG.chat && !farT) farT = setTimeout(far, 300); }
  // the messages keep clear of what floats over them, and stay at the newest when the keyboard or a taller box comes up
  function sizes() {
    var p = sc(), c = $("aiComposer"), s = $("screen-ai"); if (!p || !c) return; var z = $("rzcSheet"), h = headH(), b = c.offsetHeight + (SG.sheet && z ? z.offsetHeight : 0), y = p.clientHeight;
    var was = SG.h ? p.scrollHeight - p.scrollTop - SG.h < 80 : true, up = SG.h && (y < SG.h - 100 || b > SG.b + 100);
    [p, $("aiHello"), $("x93Find"), $("aiPassed")].forEach(function (n) { setv(n, "--rzc-head", h + "px"); setv(n, "--rzc-foot", b + "px"); });
    // a page with cards of its own (your quizzes, what to review) has no room for the one big line: its words would lie over them
    var last = p.id === "aiRemyPanel" || !s.classList.contains("ai-empty") ? null : [].slice.call(p.children).filter(function (n) { return n.offsetHeight > 8; }).pop(); s.classList.toggle("rzc-fill", !!last && last.offsetTop + last.offsetHeight - h > 100);
    if (y !== SG.h || b !== SG.b) { SG.h = y; SG.b = b; if (was && up && ST.follow && !pending(L())) ST.follow = null; if (was && SG.chat && !(ST.follow && ST.follow.on)) p.scrollTop = p.scrollHeight; }
    downBtn();
  }
  // a finger moves only what has somewhere to go: the messages, a wide table, long words in the box. Anything else would drag the whole page, most of all with an iPhone's keyboard up
  var TM = null;
  function canGo(n, dx, dy) {
    var top = $("screen-ai"), side = Math.abs(dx) > Math.abs(dy);
    for (; n && n !== top && n.nodeType === 1; n = n.parentElement) {
      var c = getComputedStyle(n), o = side ? c.overflowX : c.overflowY; if (!/auto|scroll/.test(o)) continue; var room = side ? n.scrollWidth - n.clientWidth : n.scrollHeight - n.clientHeight; if (room < 2) continue;
      if (side) return true; if (dy > 0 ? n.scrollTop > 0 : n.scrollTop < room - 1) return true;
    }
    return false;
  }
  function still(s) {
    s.addEventListener("touchstart", function (e) { TM = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY, go: null } : null; }, { passive: true });
    s.addEventListener("touchmove", function (e) { if (!SG.on || !TM || e.touches.length !== 1) return; if (TM.go === null) { var t = e.touches[0], dx = t.clientX - TM.x, dy = t.clientY - TM.y; if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; TM.go = canGo(e.target, dx, dy); } if (!TM.go && e.cancelable) e.preventDefault(); }, { passive: false });
  }
  // a press by a finger that slides a little or rests a while is still a press. A phone takes it for the start of a scroll and says nothing, so the button
  // looked pressed and did nothing. It counts while the finger is still on the button
  var PR = null;
  D.addEventListener("touchstart", function (e) {
    PR = null; if (!SG.on || e.touches.length !== 1 || !e.target.closest) return; var b = e.target.closest("#screen-ai :is(button, [role=button], [role=option], summary)"), t = e.touches[0];
    if (b && !b.disabled && !b.closest("#remyChatMessages, [draggable=true]")) PR = { b: b, x: t.clientX, y: t.clientY, at: Date.now(), s: yNow(), far: 0 };
  }, { passive: true, capture: true });
  D.addEventListener("touchmove", function (e) { if (PR && e.touches[0]) PR.far = Math.max(PR.far, Math.hypot(e.touches[0].clientX - PR.x, e.touches[0].clientY - PR.y)); }, { passive: true, capture: true });
  D.addEventListener("touchend", function (e) {
    var p = PR, t = e.changedTouches[0], ms = p ? Date.now() - p.at : 0, went = p ? Math.abs(yNow() - p.s) : 0; PR = null; if (!p || !t || !p.b.isConnected || p.far > 22 || (p.far < 3 && ms < 400)) return;
    // the page went along by a few pixels, since it had a few to give: a slow finger still meant the button, a quick one the page
    if ((went > 2 || !e.cancelable) && (ms < 110 || p.far / ms > 0.16)) return;
    var r = p.b.getBoundingClientRect(); if (t.clientX < r.left - 4 || t.clientX > r.right + 4 || t.clientY < r.top - went - 4 || t.clientY > r.bottom + went + 4) return; if (went <= 2) { var n = D.elementFromPoint(t.clientX, t.clientY); if (!n || !p.b.contains(n)) return; }
    if (e.cancelable) e.preventDefault(); p.b.click();
  }, { passive: false, capture: true });
  // what an answer opens under the question comes into view by itself
  function answerIn() { setTimeout(function () { var p = sc(), f = $("qpFeedback"); if (!p || SG.chat || !f || !f.offsetHeight) return; var over = f.getBoundingClientRect().bottom - p.getBoundingClientRect().bottom + 10; if (over > 0) p.scrollBy({ top: over / zoom(), behavior: calm() ? "auto" : "smooth" }); }, 60); }
  function watch() {
    var p = $("aiRemyPanel"), s = $("screen-ai"), c = $("aiComposer"); if (!p || !s || !c || p._rzc) return; p._rzc = 1;
    p.addEventListener("scroll", function () { if (!downBtn.t) downBtn.t = setTimeout(function () { downBtn.t = 0; downBtn(); }, 90); if (SL && !SL.hidden) SL.hidden = true; if (HV && !HV.hidden) hvHide(); }, { passive: true });
    if ($("aiQuizPanel")) new MutationObserver(function (l) { if (l.some(function (m) { return m.target.id === "qpFeedback" && m.addedNodes.length; })) answerIn(); }).observe($("aiQuizPanel"), { childList: true, subtree: true });
    still(s); s.addEventListener("scroll", function () { if (SG.on && s.scrollTop) s.scrollTop = 0; }, { passive: true });
    new MutationObserver(stageSoon).observe(s, { attributes: true, attributeFilter: ["class"] });
    [p, $("remyChatView"), $("aiQuizPanel"), $("aiDeckPanel"), $("aiCitePanel")].forEach(function (n) { if (n) new MutationObserver(stageSoon).observe(n, { attributes: true, attributeFilter: ["style"] }); });
    if (window.ResizeObserver) { var ro = new ResizeObserver(function () { if (SG.on) sizes(); }); ro.observe(c); [p, $("aiQuizPanel"), $("aiDeckPanel"), $("aiCitePanel")].forEach(function (n) { if (n) ro.observe(n); });
      // opened again, the chat settles for a moment (what floats over it is measured, pictures come in): it stays at the newest, unless a finger is on it
      new ResizeObserver(function () { if (SG.chat && Date.now() - SG.in < 1200 && !(ST.follow && ST.follow.on)) yTo(yMax()); }).observe($("remyChatMessages")); ["touchstart", "wheel", "keydown"].forEach(function (k) { s.addEventListener(k, function () { SG.in = 0; }, { passive: true, capture: true }); }); var bar = q("header.topbar"); if (bar) new ResizeObserver(stageSoon).observe(bar); if ($("x94Main")) new ResizeObserver(stageSoon).observe($("x94Main")); }
    var v = window.visualViewport; if (v) { v.addEventListener("resize", stage); v.addEventListener("scroll", stage); } addEventListener("resize", stage); addEventListener("orientationchange", function () { setTimeout(stage, 300); });
    D.addEventListener("focusout", function () { setTimeout(function () { if (SG.on) { stage(); if (scrollY && !/^(TEXTAREA|INPUT)$/.test((D.activeElement || {}).tagName || "")) pageTop(); } }, 120); });
    new MutationObserver(stageSoon).observe(H, { attributes: true, attributeFilter: ["style", "dir"] });
    stage();
  }

  /* ---- the picture behind the messages: the background chosen in Look and feel; for "The app", one drawn for the chat ---- */
  function bgDraw() { var s = $("screen-ai"), n = $("rzcBg"); if (!s || n) return; n = D.createElement("div"); n.id = "rzcBg"; n.setAttribute("aria-hidden", "true"); s.insertBefore(n, s.firstChild); }
  // Ramz's own menu, at the name, leads to that choice too
  D.addEventListener("click", function (e) {
    if (!SG.on || !(e.target.closest && e.target.closest("#screen-ai .ai-top-title"))) return;
    setTimeout(function () {
      var m = all(".x93-menu").pop(); if (!m || q("[data-rzbg]", m) || typeof openLookAndFeel !== "function") return;
      var b = D.createElement("button"); b.type = "button"; b.className = "x93-mi"; b.setAttribute("role", "menuitem"); b.setAttribute("data-rzbg", "1"); b.innerHTML = svg(I.bg) + "<span>" + esc(T("Background")) + "</span>"; m.appendChild(b);
      b.addEventListener("click", function () { D.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); m.remove(); openLookAndFeel(); var hands = false; D.addEventListener("pointerdown", function () { hands = true; }, { capture: true, once: true }); [60, 220, 420, 520, 620, 760, 1000].forEach(function (ms) { setTimeout(function () { var g = $("x94Bg"); if (g && !hands && g.getClientRects().length) g.scrollIntoView({ block: "start" }); }, ms); }); });
    }, 0);
  });

  /* ---- the box to write in: + , the words with what is attached, camera, microphone or send ---- */
  function field() {
    var box = q("#aiComposer .ai-box"), ta = $("remyInput"), f = $("rzcField"); if (!box || !ta) return;
    if (!f) {
      f = D.createElement("div"); f.id = "rzcField"; f.className = "rzc-field"; f.innerHTML = '<div id="rzcFiles" class="rzc-files" role="group" hidden></div>'; box.insertBefore(f, ta); f.appendChild(ta);
      // each page keeps its own words and its own file: they all stand in the same box
      ["deck", "summarize", "quiz", "cite"].forEach(function (k) { [k + "AttachmentChipRow", k + "Input"].forEach(function (id) { var n = $(id); if (n) f.appendChild(n); }); var t = $(k + "Input"); if (t) t.addEventListener("input", sendBtn); }); var rc = $("remyAttachmentChipRow"); if (rc) f.insertBefore(rc, ta);
      f.addEventListener("click", function (e) { if (e.target === f) { var t = $(toolNow().box); if (t) t.focus(); } });
      if (window.ResizeObserver) new ResizeObserver(sendBtn).observe(f); new MutationObserver(sendBtn).observe(q(".ai-row", box), { attributes: true, subtree: true, attributeFilter: ["disabled", "aria-busy"] });
      var cam = D.createElement("button"); cam.type = "button"; cam.id = "rzcCam"; cam.className = "rzc-round"; cam.innerHTML = svg(I.cam); cam.addEventListener("click", function () { pick("cam"); }); q(".ai-row", box).insertBefore(cam, $("aiMic"));
      $("rzcFiles").addEventListener("click", function (e) { var b = e.target.closest("[data-fx]"); if (b) return dropFile(b.dataset.fx); var o = e.target.closest("[data-fo]"); if (o) openFile(o.dataset.fo); });
    }
    if ($("rzcCam")) { $("rzcCam").setAttribute("aria-label", T("Take a photo")); $("rzcCam").hidden = !matchMedia("(pointer: coarse)").matches; }
    var plus = q("#aiComposer .ai-plus"); if (plus) plus.setAttribute("aria-label", T("Add a photo or a file")); var mic = $("aiMic"); if (mic) mic.setAttribute("aria-label", T(SG.chat ? "Record a voice message" : "Speak instead of typing"));
  }
  function has() { return !!($("remyInput") && $("remyInput").value.trim()) || FILES.length > 0 || !!ST.voice; }

  /* ---- what is attached waits in the box as small previews ---- */
  var FILES = [], OWN = null, INP = null, DOCS = ".pdf,.docx,.pptx,.ppt,.xlsx,.txt,.csv,.md";
  // one question, never two. An iPhone or iPad asks by itself where a picture is (its library, the camera, its files) and a page can't
  // pass that by, so + goes straight to it, and the app's own sheet that asked the same first (C70) stays away everywhere. A laptop's
  // file window holds pictures and files alike. Only an Android phone gets the panel, and each of its three opens the right place at once
  function ios() { return /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1); }
  window.__c70 = false;
  function onePlace() { return ios() || !matchMedia("(pointer: coarse)").matches; }
  function pick(kind) {
    sheet(false); if (!SG.chat) return pickTool(kind); if (!INP) { INP = D.createElement("input"); INP.type = "file"; INP.hidden = true; INP.id = "rzcPick"; D.body.appendChild(INP); INP.addEventListener("change", function () { var l = [].slice.call(INP.files || []); INP.value = ""; l.slice(0, 10).forEach(addFile); }); }
    INP.multiple = kind !== "cam"; INP.accept = kind === "any" ? "image/*," + DOCS : kind === "file" ? DOCS : "image/*"; if (kind === "cam") INP.setAttribute("capture", "environment"); else INP.removeAttribute("capture"); INP.click();
  }
  // Ramz's other pages keep the app's own file box, which knows what each of them can read
  function pickTool(kind) {
    var n = $("aiFileInput"); if (!n) return; if (n._acc == null) n._acc = n.accept; n.accept = kind === "photo" || kind === "cam" ? "image/*" : kind === "file" ? n._acc.split(",").filter(function (x) { return !/image|jpe?g|png|webp|hei[cf]/.test(x); }).join() : n._acc;
    if (kind === "cam") n.setAttribute("capture", "environment"); else n.removeAttribute("capture"); attach0();
  }
  function toolNow() { try { return AI_TOOLS[_aiTool()]; } catch (e) { return { box: "remyInput", send: "remyChatSendBtn" }; } }
  function isPic(f) { return /^image\//.test(f.type || "") || /\.(jpe?g|png|webp|heic|heif|bmp|tiff?|gif)$/i.test(f.name || ""); }
  function cap() { return _isProPlan(userPlan) ? 60000 : 20000; }
  function addFile(file) {
    var n = file.name || "Photo", ext = (/\.(\w+)$/.exec(n) || [])[1] || "", f = { id: newId(), name: n, pic: isPic(file), state: "read", text: "" }, lim = cap(); if (FILES.length >= 10) return toast(T("Ten at a time."));
    var ok = function (t, cut) { if (FILES.indexOf(f) < 0) return; t = String(t || ""); f.state = t.trim() ? "ok" : "bad"; f.text = t; f.cut = cut; if (!t.trim()) f.why = "No words found in it, so it won’t be sent"; filesSync(); }, no = function (m) { if (FILES.indexOf(f) < 0) return; f.state = "bad"; f.why = /no readable text|no text/i.test(m || "") ? "No words found in it, so it won’t be sent" : m && m.length < 60 ? m : "It couldn’t be read, so it won’t be sent"; filesSync(); };
    FILES.push(f); if (f.pic) { f.url = URL.createObjectURL(file); thumb(file, f); } filesSync();
    if (/^(txt|csv|md)$/i.test(ext)) { file.text().then(function (t) { ok(t.slice(0, lim), t.length > lim); }, function () { no(); }); return; }
    if (!f.pic && !/^(docx|pdf|xlsx)$/i.test(ext) && !_isPpt(file)) return no("Ramz can’t read this kind of file");
    if (offline()) return no("No internet connection.");
    var d = new FormData(); d.append("file", file, f.pic && !ext ? "photo.jpg" : _pptNamed(file).name); if (lim > 20000) d.append("limit", String(lim));
    authFetch("/api/extract-text", { method: "POST", body: d }, 60000).then(function (r) { return r.json(); }).then(function (j) { if (j.error) return no(j.error); ok(j.text, !!j.cut); }, function () { no(); });
  }
  // a small copy for the message itself (the picture stays on this phone; what goes to Ramz is the words read in it)
  function thumb(file, f) { var im = new Image(); im.onload = function () { try { var k = Math.min(1, 360 / Math.max(im.width, im.height)), c = D.createElement("canvas"); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); f.th = c.toDataURL("image/jpeg", 0.62); } catch (e) {} }; im.onerror = function () { f.pic = false; filesDraw(); }; im.src = f.url; }
  function filesSync() {
    var ok = FILES.filter(function (f) { return f.state === "ok"; }), lim = cap();
    if (!ok.length) OWN = null; else if (ok.length === 1) OWN = ok[0].kept || { name: ok[0].name, text: ok[0].text }; else OWN = { name: ok.map(function (f) { return f.name; }).join(", ").slice(0, 160), text: ok.map(function (f) { return "[" + f.name + "]\n" + f.text; }).join("\n\n").slice(0, lim) };
    aiAttachedFiles.remy = OWN; filesDraw();
  }
  function filesDraw() {
    var b = $("rzcFiles"); if (!b) return; b.hidden = !FILES.length; b.setAttribute("aria-label", T("Attached"));
    b.innerHTML = FILES.map(function (f) { return '<div class="rzc-fc rzc-fc-' + f.state + (f.pic ? " rzc-fc-pic" : "") + '"><button type="button" class="rzc-fo" data-fo="' + f.id + '" aria-label="' + esc(f.name + (f.state === "read" ? ", " + T("Being read") : f.why ? ", " + T(f.why) : "")) + '">' + (f.pic ? '<img alt="" src="' + f.url + '">' : svg(I.file) + "<span>" + esc(f.name) + "</span>") + "</button>" + (f.why ? '<span class="rzc-fw" role="alert">' + esc(T(f.why)) + "</span>" : "") + '<button type="button" class="rzc-fx" data-fx="' + f.id + '" aria-label="' + esc(T("Take off {f}", { f: f.name })) + '">' + svg(I.x) + "</button></div>"; }).join(""); sendBtn();
    if (SEND1 && !FILES.some(function (f) { return f.state === "read"; })) { SEND1 = false; sendRemyChatMessage(); }
  }
  var SEND1 = false;
  function dropFile(id) { FILES = FILES.filter(function (f) { return f.id !== id; }); SEND1 = false; filesSync(); buzz(); $("remyInput").focus({ preventScroll: true }); }
  function openFile(id) { var f = FILES.filter(function (x) { return x.id === id; })[0]; if (!f) return; if (f.pic) return x93.fsOpen({ title: f.name, html: '<img class="rzc-big" alt="' + esc(f.name) + '" src="' + f.url + '">' }); if (f.text) openDocPreview(f.name, f.text); }
  function filesGone() { FILES = []; OWN = null; filesDraw(); }
  // files handed over by another part of the app show the same way
  var chip0 = renderAttachmentChip, att0 = attachFileToAI;
  renderAttachmentChip = function (k) { if (k !== "remy" || !$("rzcFiles")) return chip0.apply(this, arguments); var a = aiAttachedFiles.remy; if (a === OWN && (a || !FILES.some(function (f) { return f.state === "ok"; }))) return; FILES = a ? [{ id: newId(), name: a.name, state: "ok", text: a.text, kept: a }] : []; OWN = a || null; filesDraw(); };
  attachFileToAI = function (f, k) { if (k !== "remy") return att0.apply(this, arguments); field(); addFile(f); };

  /* ---- + : a sheet at the bottom, with the chat still in view above it ---- */
  function sheet(on) {
    var s = $("rzcSheet"); if (!on) { if (SG.sheet) { SG.sheet = false; H.classList.remove("rzc-sheet-on"); if (s) s.hidden = true; if (SG.on) sizes(); } return; }
    if (!s) { s = D.createElement("div"); s.id = "rzcSheet"; s.className = "rzc-sheet"; s.setAttribute("role", "dialog"); $("screen-ai").appendChild(s); s.addEventListener("click", function (e) { var b = e.target.closest("[data-pick]"); if (b) return b.dataset.pick === "x" ? (sheet(false), q("#aiComposer .ai-plus").focus({ preventScroll: true })) : pick(b.dataset.pick); }); s.addEventListener("keydown", function (e) { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); sheet(false); q("#aiComposer .ai-plus").focus({ preventScroll: true }); } });
      var y0 = null; s.addEventListener("touchstart", function (e) { y0 = e.touches[0].clientY; }, { passive: true }); s.addEventListener("touchend", function (e) { if (y0 != null && e.changedTouches[0].clientY - y0 > 50) sheet(false); y0 = null; }, { passive: true }); }
    s.setAttribute("aria-label", T("Add a photo or a file"));
    s.innerHTML = '<div class="rzc-sh-top"><button type="button" class="rzc-round" data-pick="x" aria-label="' + esc(T("Close")) + '">' + svg(I.x) + '</button><i aria-hidden="true"></i></div><div class="rzc-sh-l">' + [["photo", I.photo, "Photos"], ["cam", I.cam, "Camera"], ["file", I.file, "Files"]].map(function (r) { return '<button type="button" data-pick="' + r[0] + '">' + svg(r[1]) + "<span>" + esc(T(r[2])) + "</span></button>"; }).join("") + "</div>";
    if (D.activeElement && D.activeElement.closest && D.activeElement.closest("#rzcField")) D.activeElement.blur(); s.hidden = false; SG.sheet = true; H.classList.add("rzc-sheet-on"); setv($("aiComposer"), "--rzc-sheet", s.offsetHeight + "px"); sizes(); q('[data-pick="photo"]', s).focus({ preventScroll: true }); buzz();
  }
  var attach0 = aiAttach; aiAttach = function () { if (!SG.on) return attach0.apply(this, arguments); if (onePlace()) return pick("any"); sheet(!SG.sheet); };
  D.addEventListener("focusin", function (e) { if (SG.sheet && e.target.closest && e.target.closest("#rzcField")) sheet(false); });

  /* ---- a voice message: recorded and kept on this phone, with the words the phone itself hears in it ----
     Ramz answers the words. They come from the phone's own speech recognition, which costs nothing. Where the phone hears
     none, the recording waits in the box and the person types what it says. */
  var REC = null, AU = null, HOLD0 = null;
  // while a recording waits for its words, the box says so: also after the app has drawn its own words in it again
  function holdWords() { var t = $("remyInput"), w = T("Type what it says"), p = t.getAttribute("placeholder") || ""; if (p !== w) { HOLD0 = p; t.setAttribute("placeholder", w); } }
  if (typeof _aiPaint === "function") { var paint0 = _aiPaint; _aiPaint = function () { var r = paint0.apply(this, arguments); if (ST.voice && $("rzcVoice") && $("remyInput")) holdWords(); else hint(); return r; }; }
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(hint);
  function vdb(mode, fn) { return new Promise(function (ok, no) { var r = indexedDB.open("academic-home-voice", 1); r.onupgradeneeded = function () { r.result.createObjectStore("v"); }; r.onerror = function () { no(r.error); }; r.onsuccess = function () { var d = r.result, t = d.transaction("v", mode), o = fn(t.objectStore("v")); t.oncomplete = function () { d.close(); ok(o && o.result); }; t.onerror = function () { d.close(); no(t.error); }; }; }); }
  function mmss(s) { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ":" + ("0" + s % 60).slice(-2); }
  function canRec() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder && window.indexedDB); }
  async function recStart() {
    if (REC) return; if (busy() && pending(L())) { /* a message can still be recorded while Ramz answers: it waits its turn */ }
    try { if (VT.on) voiceStop(true); listenStop(); } catch (e) {} stopAudio();
    if (!canRec()) return voiceType("remyInput", $("aiMic"));
    var R = REC = { t0: 0, lv: [], heard: "", part: "", over: false, id: "v" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6) }; sheet(false);
    try { R.st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { REC = null; recDraw(); return toast(T(e && /NotFound|Overconstrained/.test(e.name) ? "No microphone was found." : "Allow the microphone for Academic-Home to record a voice message.")); }
    if (REC !== R) { R.st.getTracks().forEach(function (t) { t.stop(); }); return; }
    var kinds = ["audio/mp4", "audio/webm;codecs=opus", "audio/webm", "audio/ogg"].filter(function (m) { return MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m); });
    try { R.mr = new MediaRecorder(R.st, kinds[0] ? { mimeType: kinds[0], audioBitsPerSecond: 32000 } : undefined); } catch (e) { R.st.getTracks().forEach(function (t) { t.stop(); }); REC = null; return voiceType("remyInput", $("aiMic")); }
    R.data = []; R.mr.ondataavailable = function (e) { if (e.data && e.data.size) R.data.push(e.data); }; R.mr.start(1000); R.t0 = Date.now();
    try { var C = window.AudioContext || window.webkitAudioContext; R.ac = new C(); R.an = R.ac.createAnalyser(); R.an.fftSize = 512; R.ac.createMediaStreamSource(R.st).connect(R.an); } catch (e) {}
    hear(R); buzz(); recDraw(); R.iv = setInterval(function () { recTick(R); }, 100); say(T("Recording"));
  }
  function hear(R) {
    var S = window.SpeechRecognition || window.webkitSpeechRecognition; if (!S) return; var r; try { r = new S(); } catch (e) { return; } R.sr = r;
    r.lang = _vtLang(); r.interimResults = true; r.continuous = true; r.maxAlternatives = 1;
    r.onresult = function (e) { var a = []; for (var i = 0; i < e.results.length; i++) { var t = String((e.results[i][0] || {}).transcript || "").trim(); if (t) a.push(t); } R.part = a.join(" "); var n = $("rzcHeard"); if (n) n.textContent = words1(R); };
    r.onerror = function (e) { R.err = e && e.error; }; r.onend = function () { if (R.part) { R.heard = (R.heard + " " + R.part).trim(); R.part = ""; } if (R.done) return R.done(); if (REC === R && !R.over && !/not-allowed|service|audio-capture|network/.test(R.err || "")) { try { r.start(); } catch (x) {} } };
    try { r.start(); } catch (e) {}
  }
  function words1(R) { var t = (R.heard + " " + R.part).replace(/\s+/g, " ").trim(); return t ? t.charAt(0).toUpperCase() + t.slice(1) : ""; }
  function recTick(R) {
    if (REC !== R) return clearInterval(R.iv); var v = 0; if (R.an) { var b = new Uint8Array(R.an.fftSize); R.an.getByteTimeDomainData(b); for (var i = 0; i < b.length; i++) v = Math.max(v, Math.abs(b[i] - 128)); } R.lv.push(Math.min(1, v / 90));
    var t = $("rzcRecT"), w = $("rzcRecW"); if (t) t.textContent = mmss((Date.now() - R.t0) / 1000); if (w) { var bars = w.children, L1 = R.lv; for (var k = 0; k < bars.length; k++) { var x = L1[L1.length - bars.length + k]; bars[k].style.height = Math.round(12 + 88 * (x || 0)) + "%"; } } if (Date.now() - R.t0 > 300000) recStop("send");
  }
  function recDraw() {
    var f = $("rzcField"), n = $("rzcRec"), on = !!(REC && REC.t0); H.classList.toggle("rzc-rec-on", on); if (!f) return; if (!on) { if (n) n.remove(); return sendBtn(); }
    if (!n) { n = D.createElement("div"); n.id = "rzcRec"; n.className = "rzc-rec"; f.appendChild(n); n.addEventListener("click", function (e) { var b = e.target.closest("[data-rec]"); if (b) recStop(b.dataset.rec); }); }
    n.innerHTML = '<div class="rzc-rec-r"><button type="button" class="rzc-i" data-rec="drop" aria-label="' + esc(T("Throw this recording away")) + '">' + svg(I.bin) + '</button><b aria-hidden="true"></b><span id="rzcRecT" role="timer">0:00</span><div id="rzcRecW" class="rzc-wave" aria-hidden="true">' + new Array(29).join("<i></i>") + '</div><button type="button" class="rzc-rec-e" data-rec="edit">' + esc(T("Edit words")) + '</button></div><p id="rzcHeard" class="rzc-heard" aria-live="polite"></p>'; sendBtn();
  }
  function shrinkLv(a, n) { var o = [], k = a.length / n; if (!a.length) return o; for (var i = 0; i < n; i++) { var m = 0; for (var j = Math.floor(i * k); j < Math.max(Math.floor(i * k) + 1, Math.floor((i + 1) * k)); j++) m = Math.max(m, a[j] || 0); o.push(Math.round(m * 100) / 100); } return o; }
  async function recStop(how) {
    var R = REC; if (!R || R.over) return; R.over = true; clearInterval(R.iv); var sec = (Date.now() - R.t0) / 1000;
    var blob = await new Promise(function (ok) { R.mr.onstop = function () { ok(new Blob(R.data, { type: R.mr.mimeType || "audio/webm" })); }; try { R.mr.stop(); } catch (e) { ok(null); } });
    if (R.sr && how !== "drop") await new Promise(function (ok) { var t = setTimeout(ok, 1500); R.done = function () { clearTimeout(t); ok(); }; try { R.sr.stop(); } catch (e) { R.done(); } }); else if (R.sr) try { R.sr.abort(); } catch (e) {}
    R.st.getTracks().forEach(function (t) { t.stop(); }); try { R.ac && R.ac.close(); } catch (e) {} REC = null; recDraw();
    if (how === "drop" || sec < 0.7) return buzz(); var said = words1(R), v = blob && blob.size > 400 ? { id: R.id, d: Math.round(sec * 10) / 10, w: shrinkLv(R.lv, 34) } : null, ta = $("remyInput");
    if (v) { try { await vdb("readwrite", function (s) { return s.put({ b: blob, at: Date.now() }, v.id); }); } catch (e) { v = null; } }
    if (how === "edit") { ta.value = (ta.value.trim() ? ta.value.trim() + " " : "") + said; ta.dispatchEvent(new Event("input", { bubbles: true })); ta.focus(); if (!said) toast(T("No words were heard.")); return; }
    if (said) { send(said, { voice: v }); composerSync(); return; }
    if (!v) return toast(T("No words were heard.")); ST.voice = v; voiceBar(); ta.focus();
  }
  // no words were heard: the recording waits here for them
  function voiceBar() {
    var f = $("rzcField"), n = $("rzcVoice"), v = ST.voice; if (!v) { if (n) { n.remove(); sendBtn(); } if (HOLD0 != null && $("remyInput")) { $("remyInput").setAttribute("placeholder", HOLD0); HOLD0 = null; } return; } if (!f) return;
    if (!n) { n = D.createElement("div"); n.id = "rzcVoice"; n.className = "rzc-vw"; f.insertBefore(n, $("remyInput")); n.addEventListener("click", function (e) { if (e.target.closest("[data-vx]")) { vdel(ST.voice); ST.voice = null; voiceBar(); return; } var b = e.target.closest("[data-vp]"); if (b) playV(ST.voice, b.closest(".rzc-vc")); }); }
    n.innerHTML = '<p role="alert">' + esc(T("No words were heard.")) + "</p><div>" + voiceHtml(v) + '<button type="button" class="rzc-i" data-vx="1" aria-label="' + esc(T("Throw this recording away")) + '">' + svg(I.x) + "</button></div>"; sendBtn(); holdWords();
  }
  function vdel(v) { if (v) vdb("readwrite", function (s) { return s.delete(v.id); }).catch(function () {}); }
  function voiceHtml(v) { return '<span class="rzc-vc" data-v="' + v.id + '"><button type="button" class="rzc-vp" data-vp="1" aria-label="' + esc(T("Play the voice message, {t}", { t: mmss(v.d) })) + '">' + svg(I.play) + '</button><span class="rzc-wave" aria-hidden="true">' + (v.w && v.w.length ? v.w : new Array(34).fill(0.1)).map(function (x) { return '<i style="height:' + Math.round(12 + 88 * x) + '%"></i>'; }).join("") + '</span><span class="rzc-vt">' + mmss(v.d) + "</span></span>"; }
  function stopAudio() { if (AU) { try { AU.a.pause(); } catch (e) {} AU.end(); } }
  function playV(v, n) {
    if (AU && AU.v === v.id) { if (AU.a.paused) { AU.a.play(); } else AU.a.pause(); return; } stopAudio();
    vdb("readonly", function (s) { return s.get(v.id); }).then(function (x) {
      if (!x || !x.b) return toast(T("This recording isn’t on this phone.")); var u = URL.createObjectURL(x.b), a = new Audio(u), me = { v: v.id, a: a }; AU = me;
      var at = function () { return q('.rzc-vc[data-v="' + v.id + '"]'); }, paint = function () { var c = at(); if (!c) return; var on = !a.paused && !a.ended, b = q(".rzc-vp", c), bars = all(".rzc-wave i", c), k = Math.floor(bars.length * Math.min(1, a.currentTime / (v.d || 1))); if (b._on !== on) { b._on = on; b.innerHTML = svg(on ? I.pause : I.play); b.setAttribute("aria-label", on ? T("Pause") : T("Play the voice message, {t}", { t: mmss(v.d) })); } bars.forEach(function (y, i) { y.classList.toggle("on", i < k); }); q(".rzc-vt", c).textContent = mmss(a.currentTime > 0 && !a.ended ? a.currentTime : v.d); };
      me.end = function () { if (AU === me) AU = null; cancelAnimationFrame(me.r); paint(); URL.revokeObjectURL(u); }; (function loop() { paint(); if (AU === me) me.r = requestAnimationFrame(loop); })(); a.onended = function () { a.currentTime = 0; me.end(); }; a.onerror = function () { me.end(); toast(T("This recording can’t be played here.")); }; a.play().catch(function () { me.end(); });
    }, function () { toast(T("This recording isn’t on this phone.")); });
  }
  var mic0 = aiVoice; aiVoice = function (b) { if (!SG.chat || b !== $("aiMic")) return mic0.apply(this, arguments); recStart(); };

  /* ---- when it was said, and what became of it ---- */
  function clock(t) { try { return new Intl.DateTimeFormat(lang(), { hour: "numeric", minute: "2-digit" }).format(new Date(t)); } catch (e) { return ""; } }
  function dayKey(t) { return new Date(t).toDateString(); }
  function day(t) {
    var a = new Date(t), b = new Date(), n = Math.round((new Date(b.getFullYear(), b.getMonth(), b.getDate()) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / 864e5);
    try { if (n === 0 || n === 1) { var s = new Intl.RelativeTimeFormat(lang(), { numeric: "auto" }).format(-n, "day"); return s.charAt(0).toUpperCase() + s.slice(1); } return new Intl.DateTimeFormat(lang(), Object.assign({ weekday: "short", day: "numeric", month: "short" }, a.getFullYear() === b.getFullYear() ? {} : { year: "numeric" })).format(a); } catch (e) { return a.toDateString(); }
  }
  // one tick: the server has it. Two: Ramz has started on it (or has answered). Nothing before either is true.
  function markOf(e, i, l) { if (e.wait) return ""; for (var k = i + 1; k < l.length && l[k].role !== "user"; k++) if (!l[k].pending && !l[k].error) return "read"; return e.mk === 2 ? "read" : e.mk === 1 ? "sent" : ""; }
  function mark(slot, m) { var l = L(), i = l.indexOf(slot), e = i > 0 && l[i - 1]; if (!e || e.role !== "user" || (e.mk || 0) >= m) return; e.mk = m; var n = row(e.id), t = n && q(".rzc-tm", n); if (t) t.outerHTML = timeHtml(e, i - 1, l); }
  function timeHtml(e, i, l) { var m = markOf(e, i, l), c = e.at ? clock(e.at) : ""; return c || m ? '<span class="rzc-tm" translate="no">' + esc(c) + (m ? '<span class="rzc-mk rzc-mk-' + m + '" role="img" aria-label="' + esc(T(m === "read" ? "Read" : "Sent")) + '">' + svg(m === "read" ? I.tick2 : I.tick) + "</span>" : "") + "</span>" : ""; }

  /* ================================================================ 5. what can be tapped */
  function entryOf(el) { var n = el.closest("[data-rk], [data-of]"); if (!n) return null; var id = n.getAttribute("data-rk") || n.getAttribute("data-of"), i = find(id); return i < 0 ? null : L()[i]; }
  function partOf(e, el) {
    var n = el && el.closest(".rzc-p"); if (!n || !e) return null; var k = n.getAttribute("data-p"), P = partsOf(ST.A[e.id] ? ST.A[e.id].text().slice(0, ST.A[e.id].shown) : e.content || "", !!ST.A[e.id]).parts;
    return { k: k, p: P[+k.slice(1)], n: n };
  }
  function copyText(t, m) { try { copyToClipboard(t, m || T("Copied"), null); } catch (e) { try { navigator.clipboard.writeText(t); toast(m || T("Copied")); } catch (x) {} } }
  // the app's own functions read an answer by its place in the chat; a quiz or a draft in it goes there in plain words
  function withPlain(e, fn) { var i = find(e.id), had = e.content; if (i < 0) return; if (/```(quiz|draft)/.test(had || "")) e.content = plain(e); try { return fn(i); } finally { e.content = had; } }
  function copyAnswer(e) { if (/```|^•? ?\[[ x]\]|^\|/m.test(e.content || "")) return copyText(plain(e)); withPlain(e, function (i) { copyRemyMessage(i); }); }
  function listen(e) {
    var k = lnKey(e.id); if (_lnOn(k)) { listenStop(); return setTimeout(render, 80); }
    listenPlay({ key: k, label: T("Ramz’s answer"), root: function () { return row(e.id); }, skip: ".rzc-foot, .rzc-did, .rzc-src, .rzc-refs, .rzc-notes, .rzc-row, .rzc-rxs, .rzc-huh, .rzc-stopped, .x92-why, .x93-grow, .ai-unsourced, .cite-ns, .rzc-prog, .sr-only" });
    setTimeout(render, 80);
  }
  function rate(e, v, why) {
    e.rate = v; if (why || v === 1) delete e.why; else e.why = 1; render();
    var b = { rating: v, answer: plain(e).slice(0, 4000), kind: "chat" }; if (why) b.reason = why;
    try { authFetch("/api/feedback", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(function (r) { if (!r.ok) throw 0; }).catch(function () { toast(T("Your rating couldn’t be sent. Check your connection, then tap it again.")); }); } catch (x) {}
    if (v === 1) toast(T("Thanks. Marked as helpful")); else if (why) toast(T("Thanks. This helps fix it"));
  }
  function react(e, k, r) { e.rx = e.rx || {}; if (!r || e.rx[k] === r) delete e.rx[k]; else e.rx[k] = r; if (!Object.keys(e.rx).length) delete e.rx; render(); buzz(); if (r && e.rx && e.rx[k]) { var c = row(e.id) && q('[data-p="' + k + '"] .rzc-rxc', row(e.id)); if (c && c.animate && !calm()) c.animate([{ transform: "scale(.2)" }, { transform: "scale(1.25)" }, { transform: "none" }], { duration: 360, easing: "cubic-bezier(.2,.9,.3,1.3)" }); say(T(RXI[r][2])); } }
  function quote(e, text, k) { ST.edit && editEnd(); ST.quote = { id: e.id, k: k || "", text: String(text || "").replace(/\s+/g, " ").trim().slice(0, 600) }; bar(); buzz(); $("remyInput").focus({ preventScroll: true }); }
  function openSource(r) { var b = D.createElement("button"); b.className = "x92-cite"; b.hidden = true; b.x92ref = r; D.body.appendChild(b); b.click(); b.remove(); }
  function full(e) { var n = row(e.id); if (n && window.x93) x93.fsOpen({ title: T("Ramz’s answer"), node: n, from: n, onClose: function () { setTimeout(render, 30); } }); }
  function jump(id, k) {
    var n = row(id); if (!n) return; var t = (k && q('[data-p="' + k + '"]', n)) || n; letGo();
    t.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" }); t.classList.remove("rzc-lit"); void t.offsetWidth; t.classList.add("rzc-lit"); setTimeout(function () { t.classList.remove("rzc-lit"); }, 1700); try { t.focus({ preventScroll: true }); } catch (x) {}
  }
  function follow1(e, k) {
    var m = { simpler: "Explain that more simply, as if I'm new to the topic.", example: "Give me a real-world example of that.", steps: "Explain that step by step: one numbered step at a time, each in a sentence or two.", exam: "Write that as a model exam answer: a one-line introduction, the main points under short headings, and a one-line conclusion, the way a marker wants it.", shorter: "Make that shorter: only the key points, in a few lines.", more: "Carry on from where you stopped." };
    if (m[k]) return send(T(m[k]), { direct: true });
    withPlain(e, function (i) { remyFollowUp(k, i); });
  }
  var ACT = {
    copy: function (e) { copyAnswer(e); }, listen: listen, reply: function (e, a, b) { var P = partsOf(e.content || "").parts; quote(e, picked(row(e.id)) || (P.length ? plainPart(P[0], e) : ""), "p0"); },
    up: function (e) { rate(e, 1); }, down: function (e) { rate(e, -1); }, why: function (e, a) { rate(e, -1, a); }, more: function (e, a, b) { answerMenu(e, null, { at: b }); }, grow: function (e) { full(e); },
    did: function (e) { e.ui = e.ui || {}; e.ui.did = !e.ui.did; render(); }, carry: carry, unrx: function (e, a, b) { react(e, b.dataset.k, null); }, jump: function (e) { jump(e.quote.id, e.quote.k); },
    ver: function (e, a) { version(e.id, +a); }, now: function () { drain(true); },
    back: function (e) { var l = L(), i = l.indexOf(e), ta = $("remyInput"); if (i < 0) return; l.splice(i, 1); ta.value = (e.content + (ta.value.trim() ? "\n" + ta.value : "")); if (e.att && !aiAttachedFiles.remy) { aiAttachedFiles.remy = e.att; try { renderAttachmentChip("remy"); } catch (x) {} } if (e.quote) ST.quote = e.quote; try { autoGrowRemyInput(ta); _d48Keep("remyInput", ta.value); } catch (x) {} if (l.length) render(); else { _showRemyWelcome(); saveChats(); try { _aiRepaint(); } catch (x) {} } bar(); composerSync(); ta.focus(); },
    retry: function (e) { retryRemyMessage(find(e.id)); }, "err-edit": function (e) { aiErrEdit("remy", find(e.id)); composerSync(); }, "err-copy": function (e, a, b) { aiErrCopy("remy", find(e.id), null); },
    choice: function (e, a) { send(e.choices[+a], { direct: true }); }, other: function () { $("remyInput").focus(); }, next: function (e, a) { send(e.next[+a], { direct: true }); }, step: function (e, a) { follow1(e, a); }, steps: function (e) { e.ui = e.ui || {}; e.ui.steps = !e.ui.steps; render(); },
    part: function (e, a, b) { var x = partOf(e, b); if (x) send(T("Explain this part more simply"), { direct: true, quote: { id: e.id, k: x.k, text: plainPart(x.p, e).replace(/\s+/g, " ").slice(0, 600) } }); },
    open: function (e) { buzz(); jobOpen(e); }, "job-again": function (e) { jobAgain(e.job); }, pic: function (e, a) { x93.fsOpen({ title: T("Picture"), html: '<img class="rzc-big" alt="" src="' + esc(e.pics[+a]) + '">' }); }, pnext: function (e, a) { remyPlanChoose(find(e.id), e.plan.next[+a]); },
    pick: function (e, a, b) { var x = partOf(e, b), g = tap(e, x.p.id), at = g.at || 0; g.a = g.a || []; if (g.a[at]) return; g.a[at] = a; buzz(a === x.p.qs[at].a ? "success" : "select"); redraw(e); },
    "quiz-next": function (e, a, b) { var x = partOf(e, b), g = tap(e, x.p.id); g.at = (g.at || 0) + 1; redraw(e, x.k); }, "quiz-prev": function (e, a, b) { var x = partOf(e, b), g = tap(e, x.p.id); g.at = Math.max(0, (g.at || 0) - 1); redraw(e, x.k); },
    "quiz-again": function (e, a, b) { var x = partOf(e, b); e.tap[x.p.id] = {}; redraw(e, x.k); }, "quiz-look": function (e, a, b) { var x = partOf(e, b), g = tap(e, x.p.id); g.at = 0; g.look = 1; redraw(e, x.k); },
    "quiz-over": function (e) { send(T("Go over what I missed"), { direct: true }); },
    "draft-edit": function (e, a, b) { var x = partOf(e, b); ST.draft = e.id + x.p.id; ST.draftFocus = 1; render(); }, "draft-done": function (e, a, b) { ST.draft = null; render(); buzz(); }, "draft-undo": function (e, a, b) { var x = partOf(e, b); delete tap(e, x.p.id).text; render(); },
    "draft-copy": function (e, a, b) { copyText(strip(draftText(e, partOf(e, b).p))); }, "draft-write": function (e, a, b) { var p = partOf(e, b).p; toWrite(p.title || T("Draft"), draftText(e, p)); },
    tick: function (e, a, b) { var x = partOf(e, b), g = tap(e, x.p.id), r = todoRows(x.p, e); g.on = g.on || {}; g.on[a] = !r[+a].on; buzz(g.on[a] ? "success" : "select"); redraw(e); }, "todo-copy": function (e, a, b) { copyText(plainPart(partOf(e, b).p, e)); }, "todo-keep": function (e, a, b) { keepSteps(e, partOf(e, b).p); },
    "table-copy": function (e, a, b) { var p = partOf(e, b).p, r = rowsOf(p), t = r.map(function (x) { return x.join("\t"); }).join("\n"), h = (q("table", b.closest(".rzc-p")) || {}).outerHTML || ""; try { navigator.clipboard.write([new ClipboardItem({ "text/plain": new Blob([t], { type: "text/plain" }), "text/html": new Blob([h], { type: "text/html" }) })]).then(function () { toast(T("Copied")); }, function () { copyText(t); }); } catch (x) { copyText(t); } },
    "table-save": function (e, a, b) { var r = rowsOf(partOf(e, b).p), c = "\ufeff" + r.map(function (x) { return x.map(function (v) { v = /^[=+@]|^-\D/.test(v) ? "'" + v : v; return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }).join(","); }).join("\r\n"), u = URL.createObjectURL(new Blob([c], { type: "text/csv;charset=utf-8" })), l = D.createElement("a"); l.href = u; l.download = (strip(r[0] && r[0].join(" ")).replace(/[\\/:*?"<>|]+/g, " ").trim().slice(0, 50) || "Table") + ".csv"; D.body.appendChild(l); l.click(); l.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 2000); toast(T("Saved for Excel")); },
    "table-full": function (e, a, b) { var t = q("table", b.closest(".rzc-p")); if (t && window.x93) x93.fsOpen({ title: T("Table"), html: '<div class="rzc-fulltable">' + t.outerHTML + "</div>", from: b.closest(".rzc-p") }); }, "code-copy": function (e, a, b) { copyText(partOf(e, b).p.md); }
  };
  // a tap in a card draws the chat again and keeps it (while the answer still arrives, only the card)
  function redraw(e, k) { if (ST.A[e.id]) { ST.A[e.id].drew = false; run(); saveChats(); } else render(); if (k) { var n = row(e.id), c = n && q('[data-p="' + k + '"]', n); if (c) { var h = q(".rzc-cin", c); if (h && h.animate && !calm()) h.animate([{ opacity: 0, transform: "translateX(" + (rtl() ? -18 : 18) + "px)" }, { opacity: 1, transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.3,1)" }); var f = q(".rzc-opt:not([aria-disabled]), .rzc-row button", c); if (f) f.focus({ preventScroll: true }); } } }
  D.addEventListener("click", function (ev) {
    var s = ev.target.closest && ev.target.closest(".rzc-s"); if (s) { var list = s.parentNode.rzcCards; if (list && list[+s.dataset.s]) openSource(list[+s.dataset.s].r); return; }
    var vb = ev.target.closest && ev.target.closest(".rzc-u [data-vp]"); if (vb) { var ve = entryOf(vb); if (ve && ve.voice) playV(ve.voice, vb.closest(".rzc-vc")); return; }
    var b = ev.target.closest && ev.target.closest("[data-rz]"); if (!b || b.disabled) return;
    var e = entryOf(b), m = /^([^:]+)(?::(.*))?$/.exec(b.getAttribute("data-rz")); if (!e || !ACT[m[1]]) return;
    if (/^(next|choice|step|quiz-over|carry|part)$/.test(m[1])) buzz();
    ev.preventDefault(); ACT[m[1]](e, m[2], b);
  });
  D.addEventListener("input", function (ev) {
    var t = ev.target; if (t.id === "remyInput") return sendBtn();
    if (!t.classList || !t.classList.contains("rzc-ta")) return; var e = entryOf(t), x = partOf(e, t); if (!x) return; tap(e, x.p.id).text = t.value; sizeTa(t);
    clearTimeout(ST.keep); ST.keep = setTimeout(saveChats, 400);
  });
  function picked(within) { var s = getSelection(); if (!s || s.isCollapsed || !within || !within.contains(s.anchorNode)) return ""; return s.toString().trim(); }

  function toWrite(title, text) {
    var go1 = function () {
      try { openWrite(); weNew(); } catch (e) { return toast(T("Write didn’t open. Your draft is still here.")); }
      var t0 = Date.now(), iv = setInterval(function () {
        var d = null; try { d = typeof we !== "undefined" && we && we.isNew && _weDoc(); } catch (e) {}
        if (!d && Date.now() - t0 < 12000) return; clearInterval(iv); if (!d) return toast(T("Write didn’t open. Your draft is still here."));
        setTimeout(function () {
          try {
            we.name = title.slice(0, 80); d.focus(); var r = D.createRange(); r.selectNodeContents(d); r.collapse(true); var s = getSelection(); s.removeAllRanges(); s.addRange(r);
            strip(text).split("\n").forEach(function (line, i) { if (i) D.execCommand("insertParagraph"); if (line) D.execCommand("insertText", false, line); });
            all("#weName, .we-name, [data-we-name]").forEach(function (n) { if ("value" in n) n.value = we.name; else n.textContent = we.name; });
          } catch (e) { copyText(text, T("Write is open and your draft is copied. Paste it in.")); }
        }, 250);
      }, 120);
    };
    go1();
  }
  function pdb() { return new Promise(function (ok, no) { var r = indexedDB.open("academic-home-projects", 1); r.onupgradeneeded = function () { var d = r.result; if (!d.objectStoreNames.contains("projects")) d.createObjectStore("projects", { keyPath: "id" }); if (!d.objectStoreNames.contains("files")) d.createObjectStore("files", { keyPath: "id" }); }; r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; }); }
  function ptx(mode, fn) { return pdb().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction("projects", mode), o = fn(t.objectStore("projects")); t.oncomplete = function () { ok(o && o.result); d.close(); }; t.onerror = function () { no(t.error); d.close(); }; }); }); }
  // the steps go into one of the person's projects, where the app already keeps steps to do
  function keepSteps(e, p) {
    var rowsNow = todoRows(p, e);
    ptx("readonly", function (s) { return s.getAll(); }).then(function (list) {
      list = (list || []).sort(function (a, b) { return (b.updated || 0) - (a.updated || 0); });
      var h = '<div class="rzc-pick" translate="no">' + (list.length ? '<div class="home-list">' + list.map(function (x, i) { return '<button type="button" class="home-row" data-pk="' + i + '"><span class="hr-txt"><strong>' + esc(x.name) + "</strong></span>" + svg(I.chev) + "</button>"; }).join("") + "</div>" : "") + '<form class="x92-newp"><label class="x92-label" for="rzcNewP">' + esc(T("New project")) + '</label><input class="x88-input" id="rzcNewP" maxlength="80" autocomplete="off"><button type="submit" class="btn btn-primary btn-block x92-full">' + esc(T("Create project and keep it")) + "</button></form></div>";
      x93.fsOpen({ title: T("Keep in a project"), html: h, from: row(e.id) && q('[data-card="' + p.id + '"]', row(e.id)) }); var box = q("#x93FullBody .rzc-pick"); if (!box) return;
      var put1 = function (x) { x.todos = (x.todos || []).concat(rowsNow.map(function (r) { return { t: strip(r.t), done: r.on }; })); x.updated = Date.now(); ptx("readwrite", function (s) { s.put(x); }).then(function () { tap(e, p.id).kept = x.name; x93.fsClose(); render(); toast(T("Kept in {p}", { p: x.name })); }, function () { toast(T("Couldn’t save on this phone. Check its free space.")); }); };
      box.addEventListener("click", function (ev) { var b = ev.target.closest("[data-pk]"); if (b) put1(list[+b.dataset.pk]); });
      q("form", box).addEventListener("submit", function (ev) { ev.preventDefault(); var n = q("input", box).value.trim(); if (!n) return q("input", box).focus(); put1({ id: "p" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: n, course: "", due: "", goal: 0, draft: "", notes: "", todos: [], research: [], files: [], created: Date.now() }); });
    }, function () { toast(T("Couldn’t save on this phone. Check its free space.")); });
  }

  /* ================================================================ 6. menus, reactions, and the ways to reach them */
  function isDoc(e) { try { return _rz63IsDoc(e); } catch (x) { return false; } }
  function answerItems(e, x) {
    var P = x || null, txt = function () { return P ? plainPart(P.p, e) : plain(e); }, i = find(e.id), last = i, can = false; try { can = listenOk(); } catch (z) {} while (L()[last + 1] && !L()[last + 1].wait) last++;
    var it = [["Reply", I.reply, function () { quote(e, txt(), P ? P.k : "p0"); }], ["Copy", I.copy, function () { P ? copyText(txt()) : copyAnswer(e); }]];
    it.push(["Select text", I.select, function () { selectIn(P ? P.n : row(e.id)); }]);
    if (can) it.push(["Listen", I.listen, function () { listen(e); }]);
    it.push(["Full screen", I.grow, function () { full(e); }]);
    if (i === last && L()[i - 1] && L()[i - 1].role === "user" && !(L()[i - 1].file && !L()[i - 1].att)) it.push(["Answer again", I.again, function () { again(find(e.id)); }]);
    if (isDoc(e)) it.push(["Download as Word", I.word, function () { withPlain(e, function (k) { downloadRemyMessageAsWord(k, D.createElement("button")); }); }]);
    it.push(["Humanizer", I.human, function () { openHumanizer(txt()); }], ["AI detector", I.aid, function () { openAidDetector(txt()); }]);
    it.push(["Helpful", I.up, function () { rate(e, 1); }, e.rate === 1], ["Not helpful", I.down, function () { rate(e, -1); }, e.rate === -1]);
    return it;
  }
  function meItems(e) {
    var it = []; if (!e.wait) it.push(["Edit", I.edit, function () { if (busy()) return toast(T("Ramz is still answering. Stop the answer first, or wait for it.")); edit(e.id); }]); else it.push(["Take back", I.edit, function () { ACT.back(e); }]);
    it.push(["Copy", I.copy, function () { copyText(e.content); }], ["Select text", I.select, function () { selectIn(q(".rzc-u", row(e.id))); }]);
    return it;
  }
  // the five reactions sit at the top of the menu; the left and right arrow keys reach them
  function rxRow(menu, e, k, close) {
    var d = D.createElement("div"); d.className = "rzc-rx"; d.setAttribute("role", "group"); d.setAttribute("aria-label", T("React"));
    d.innerHTML = RX.map(function (r) { return '<button type="button" role="menuitemradio" tabindex="-1" class="rzc-rx-' + r[0] + '" aria-checked="' + !!(e.rx && e.rx[k] === r[0]) + '" data-rx="' + r[0] + '" aria-label="' + esc(T(r[2])) + '" title="' + esc(T(r[2])) + '">' + svg(I[r[1]]) + "</button>"; }).join("");
    menu.insertBefore(d, menu.firstChild);
    d.addEventListener("click", function (ev) { var b = ev.target.closest("[data-rx]"); if (!b) return; ev.stopPropagation(); close(); react(e, k, b.dataset.rx); });
    menu.addEventListener("keydown", function (ev) { if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return; ev.preventDefault(); ev.stopPropagation(); var bs = all("button", d), i = bs.indexOf(D.activeElement), s = (ev.key === "ArrowRight") !== rtl() ? 1 : -1; bs[i < 0 ? 0 : (i + s + bs.length) % bs.length].focus(); }, true);
    if (!calm()) all("button", d).forEach(function (b, i) { if (b.animate) b.animate([{ transform: "scale(.3)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 240, delay: 30 + i * 28, fill: "backwards", easing: "cubic-bezier(.2,.9,.3,1.35)" }); });
  }
  function topFit(m) { var t = headSafe(), r = m.getBoundingClientRect(); if (r.bottom > innerHeight - 10) m.style.top = Math.max(t, innerHeight - 10 - r.height) + "px"; r = m.getBoundingClientRect(); if (r.height > innerHeight - t - 10) { m.style.top = t + "px"; m.style.maxHeight = innerHeight - t - 10 + "px"; m.style.overflowY = "auto"; } }
  function headSafe() { if (SG.on) return $("screen-ai").getBoundingClientRect().top + 8 + (parseFloat(getComputedStyle(H).getPropertyValue("--x97-top")) || 0); return (parseFloat(getComputedStyle(H).getPropertyValue("--x97-top")) || 0) + 10; }
  function answerMenu(e, x, o) {
    var it = answerItems(e, x), k = x ? x.k : "p0";
    x93.menuOpen(o.at, T("This answer"), it.map(function (i) { return { label: T(i[0]), icon: svg(i[1]), go: i[2], pressed: !!i[3] }; }));
    var m = all(".x93-menu").pop(); if (m) { rxRow(m, e, k, function () { m.remove(); D.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); }); topFit(m); }
  }
  // held, right-clicked, or Shift+F10: the pressed part stays lit, its choices beside it
  function pressMenu(n, pt) {
    var e = entryOf(n), me = n.classList.contains("rzc-u"), x = me ? null : partOf(e, n); if (!e || (!me && !x)) return; var it = me ? meItems(e) : answerItems(e, x);
    x99.openMenu(n, it.map(function (i) { return { raw: svg(i[1]), label: T(i[0]), go: i[2] }; }), { point: pt, title: T(me ? "Your message" : "This answer") });
    var m = q(".x99-menu"); if (m && !me && !ST.A[e.id]) { rxRow(m, e, x.k, function () { x99.closeMenu(false); }); topFit(m); }
  }
  function selectIn(n) { if (!n) return; n.classList.add("rzc-sel"); var r = D.createRange(); r.selectNodeContents(n); var s = getSelection(); s.removeAllRanges(); s.addRange(r); var off = function () { if (!getSelection().toString()) { n.classList.remove("rzc-sel"); D.removeEventListener("selectionchange", off); } }; setTimeout(function () { D.addEventListener("selectionchange", off); }, 300); }
  var HOLD = ".rzc-a:not(.x93-in-full) > .rzc-p, .rzc-u", NOT = "input, textarea, a, .rzc-src, .rzc-opt, .rzc-row button, .rzc-tl button, .x92-cite, .rzc-rxc";
  function held(t) { if (!t || !t.closest || t.closest(NOT)) return null; var n = t.closest(HOLD); return n && n.closest("#remyChatMessages") && !n.classList.contains("rzc-sel") ? n : null; }
  var P0 = null;
  D.addEventListener("touchstart", function (ev) {
    if (ev.touches.length !== 1) { P0 = null; return; } var t = ev.touches[0], n = held(ev.target); if (!n) { P0 = null; return; }
    P0 = { n: n, x: t.clientX, y: t.clientY, fired: false, sw: 0, wide: !!ev.target.closest(".rzc-tw, .rzc-code"), t: setTimeout(function () { if (!P0) return; P0.fired = true; buzz(); try { getSelection().removeAllRanges(); } catch (e) {} pressMenu(n, { x: P0.x, y: P0.y }); }, 430) };
  }, { passive: true });
  // a part drawn to the side is replied to (to the right; in Arabic to the left)
  D.addEventListener("touchmove", function (ev) {
    if (!P0 || P0.fired) return; var t = ev.touches[0], dx = t.clientX - P0.x, dy = t.clientY - P0.y, s = rtl() ? -1 : 1;
    if (Math.abs(dx) > 8 || Math.abs(dy) > 8) clearTimeout(P0.t);
    if (!P0.sw) { if (Math.abs(dy) > 10 || P0.wide || P0.x < 24 || P0.x > innerWidth - 24 || P0.n.classList.contains("rzc-u")) { if (Math.abs(dy) > 10) P0 = null; return; } if (dx * s > 14 && Math.abs(dx) > Math.abs(dy) * 1.6) { P0.sw = 1; P0.n.classList.add("rzc-swipe"); } else return; }
    if (ev.cancelable) ev.preventDefault(); var d = Math.max(0, Math.min(72, dx * s - 10)); P0.d = d; P0.n.style.setProperty("--sw", d * s + "px"); P0.n.style.setProperty("--swo", Math.min(1, d / 48)); if (d >= 48 && !P0.hit) { P0.hit = 1; buzz(); } if (d < 48) P0.hit = 0;
  }, { passive: false });
  function letUp(ev) {
    var p = P0; P0 = null; if (!p) return; clearTimeout(p.t); if (p.fired && ev.cancelable) ev.preventDefault();
    if (p.sw) { p.n.classList.add("rzc-swback"); p.n.style.setProperty("--sw", "0px"); p.n.style.setProperty("--swo", 0); setTimeout(function () { p.n.classList.remove("rzc-swipe", "rzc-swback"); }, 240); if (p.hit) { var e = entryOf(p.n), x = partOf(e, p.n); if (x) quote(e, plainPart(x.p, e), x.k); } }
  }
  // (a swipe that replies, or the end of a long press, is not also the swipe that opens Ramz's side panel: that one works from everywhere else)
  D.addEventListener("touchend", function (ev) { if (P0 && (P0.sw || P0.fired)) ev.stopPropagation(); letUp(ev); }, { passive: false, capture: true }); D.addEventListener("touchcancel", letUp, { passive: true });
  D.addEventListener("contextmenu", function (ev) { var n = held(ev.target); if (!n) return; if (P0 && P0.fired) return ev.preventDefault(); if (picked(n)) return; ev.preventDefault(); if (!P0) pressMenu(n, { x: ev.clientX, y: ev.clientY }); });
  D.addEventListener("keydown", function (ev) { if (!((ev.key === "F10" && ev.shiftKey) || ev.key === "ContextMenu" || (ev.key === "Enter" && !ev.shiftKey))) return; var a = D.activeElement; if (!a || !a.matches || !a.matches(".rzc-p, .rzc-u")) return; ev.preventDefault(); ev.stopPropagation(); pressMenu(a); }, true);

  // with a mouse, the part under it shows React, Reply and More at its corner
  var HV = null, hvT = 0;
  function hov() {
    if (HV) return HV; HV = D.createElement("div"); HV.className = "rzc-hov"; HV.setAttribute("translate", "no"); HV.setAttribute("aria-hidden", "true"); HV.hidden = true; ($("remyChatView") || D.body).appendChild(HV);
    HV.addEventListener("click", function (ev) { var b = ev.target.closest("button"), n = HV._n; if (!b || !n || !n.isConnected) return; var e = entryOf(n), me = n.classList.contains("rzc-u"), x = me ? null : partOf(e, n), a = b.dataset.h;
      if (a === "edit") { if (busy()) return toast(T("Ramz is still answering. Stop the answer first, or wait for it.")); edit(e.id); } else if (a === "copy") copyText(e.content); else if (a === "reply") quote(e, picked(n) || plainPart(x.p, e), x.k); else if (a === "react") hovRx(e, x.k); else pressMenu(n, { x: ev.clientX, y: ev.clientY }); if (a !== "react") hvHide(); });
    HV.addEventListener("mouseenter", function () { clearTimeout(hvT); }); HV.addEventListener("mouseleave", function () { hvSoon(); });
    return HV;
  }
  function hovRx(e, k) { HV.innerHTML = ""; rxRow(HV, e, k, hvHide); }
  function hvHide() { if (HV) { HV.hidden = true; HV._n = null; } } function hvSoon() { clearTimeout(hvT); hvT = setTimeout(hvHide, 220); }
  D.addEventListener("mouseover", function (ev) {
    if (!matchMedia("(hover: hover) and (pointer: fine)").matches) return; var n = ev.target.closest && ev.target.closest(HOLD); if (!n || !n.closest("#remyChatMessages")) { if (HV && !HV.contains(ev.target)) hvSoon(); return; }
    clearTimeout(hvT); var e = entryOf(n); if (!e || ST.A[e.id] || e.pending || e.wait) return hvHide(); var b = hov(); if (b._n === n && !b.hidden) return; b._n = n; var me = n.classList.contains("rzc-u"), mk = function (h, i, l) { return '<button type="button" tabindex="-1" data-h="' + h + '" title="' + esc(T(l)) + '">' + svg(i) + "</button>"; };
    b.innerHTML = me ? mk("edit", I.edit, "Edit") + mk("copy", I.copy, "Copy") : mk("react", I.face, "React") + mk("reply", I.reply, "Reply") + mk("more", I.more, "More"); b.hidden = false;
    var v = $("remyChatView").getBoundingClientRect(), r = n.getBoundingClientRect(), w = b.offsetWidth, end = rtl() ? !me : me; b.style.top = r.top - v.top - 16 + "px"; b.style.left = Math.max(0, me ? (rtl() ? r.right - v.left + 6 : r.left - v.left - w - 6) : rtl() ? r.left - v.left + 10 : r.right - v.left - w - 10) + "px"; if (me) b.style.top = r.top - v.top + (r.height - b.offsetHeight) / 2 + "px";
  });
  // words chosen in an answer can be asked about on their own
  var SL = null;
  D.addEventListener("selectionchange", function () { clearTimeout(selT); selT = setTimeout(selShow, 260); }); var selT = 0;
  function selShow() {
    var s = getSelection(), a = s && !s.isCollapsed && s.anchorNode && (s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentElement), n = a && a.closest && a.closest("#remyChatMessages .rzc-a > .rzc-p"), t = n ? s.toString().trim() : "";
    if (!t || t.length < 2 || /^(TEXTAREA|INPUT)$/.test((D.activeElement || {}).tagName || "")) { if (SL) SL.hidden = true; return; }
    if (!SL) { SL = D.createElement("button"); SL.type = "button"; SL.className = "rzc-ask"; SL.setAttribute("translate", "no"); D.body.appendChild(SL); SL.addEventListener("mousedown", function (e) { e.preventDefault(); }); SL.addEventListener("click", function () { var e = entryOf(SL._n); SL.hidden = true; if (e) quote(e, SL._t, SL._n.getAttribute("data-p")); getSelection().removeAllRanges(); }); }
    SL._n = n; SL._t = t; SL.innerHTML = svg(I.reply) + "<span>" + esc(T("Ask about this")) + "</span>"; SL.hidden = false; var r = s.getRangeAt(0).getBoundingClientRect(); SL.style.left = Math.max(8, Math.min(innerWidth - SL.offsetWidth - 8, r.left + r.width / 2 - SL.offsetWidth / 2)) + "px"; SL.style.top = Math.min(innerHeight - 60, r.bottom + 10) + "px";
  }
  addEventListener("scroll", function () { if (SL && !SL.hidden) SL.hidden = true; }, { passive: true });

  /* ================================================================ 7. keeping, and starting up */
  /* a chat is kept whole (it was cut to its last 40 messages), and an answer still being written is kept with what has
     come of it and the key it can be collected with */
  var keep0 = _chatForSaving;
  _chatForSaving = function (l) {
    if (l !== L() && !(l || []).some(function (e) { return e && typeof e.id === "string" && e.id.charAt(0) === "r"; })) return keep0.apply(this, arguments);
    return l.slice(-300).map(function (e) {
      if (e && e.pending) return Object.assign({ role: "assistant", id: e.id, error: true, lost: 1, content: "This reply was interrupted. Tap Retry to ask again.", at: e.at || Date.now() }, e.once ? { once: e.once } : {}, e.text ? { text: e.text } : {}, e.tap ? { tap: e.tap } : {});
      if (!e || !e.ui) return e; var t = Object.assign({}, e); delete t.ui; return t;
    });
  };
  renderRemyChatMessages = render;
  // another chat is opened: what belonged to the last one is put away, and one that was cut short is collected
  var show0 = _chatShow;
  _chatShow = function (k, l) { if (k === "remy") { if (ST.edit) editEnd(true); ST.quote = null; ST.draft = null; ST.follow = null; ST.A = {}; ST.list = null; if (HV) hvHide(); } var r = show0.apply(this, arguments); if (k === "remy") { bar(); setTimeout(wake, 60); } return r; };
  function wake() { watch(); recover(); jobsBack(); drain(); paintBits(); newsWords(); }
  // an older version kept a long chat's first messages only in the phone's own store: they come back
  function whole() { try { var l = L(), info = _chatInfo.get(l); if (!info || !info.id || !l.length || busy(l)) return; _chatLoad("remy", info.id).then(function (c) { var m = c && c.messages; if (!m || l !== L() || busy(l) || m.length <= l.length || !l[0]) return; var at = -1; for (var i = 0; i < m.length; i++) if (l[0].id ? m[i].id === l[0].id : m[i].role === l[0].role && m[i].content === l[0].content) { at = i; break; } if (at > 0) { l.unshift.apply(l, m.slice(0, at)); render(); } }, function () {}); } catch (e) {} }
  function start() { if (L().length) { render(); _scrollChatToLatest("remyChatView", false); whole(); } setTimeout(wake, 400); greet(); var ta = $("remyInput"); if (ta && !ta._rzc) { ta._rzc = 1; ta.setAttribute("enterkeyhint", "send"); } }
  var rest0 = typeof restoreChats === "function" ? restoreChats : null;
  if (rest0) restoreChats = function () { var r = rest0.apply(this, arguments); setTimeout(function () { whole(); wake(); }, 300); return r; };
  addEventListener("pagehide", function () { if (pending(L())) saveChats(); });
  D.addEventListener("visibilitychange", function () { if (D.hidden) { if (pending(L())) saveChats(); } else { if (Object.keys(ST.A).length) run(); setTimeout(wake, 300); } });
  // another language chosen: its words are fetched once, then the chat is drawn in it
  function speak() { ST.lang = lang(); if (ST.lang !== "en" && !window.RZCW && window.RZCF) { var s = D.createElement("script"); s.src = window.RZCF; s.onload = speak; window.RZCF = ""; D.head.appendChild(s); return; } if (L().length) render(); paintBits(); newsWords(); hint(); greet(); }
  // the words of p-rzcw come in after the app has put the page into the language: whatever they add is written once more, and the app translates it
  function greet() { if (!window.RZCH || ST.lang === "en" || !window.x95) return; RZCH(); var w = D.createTreeWalker(D.body, NodeFilter.SHOW_TEXT), n, l = [], KEEP = "script,style,textarea,input,select,code,pre,[contenteditable],[translate=no]"; while ((n = w.nextNode())) { var v = n.nodeValue; if (/[a-z]{2}/i.test(v) && !(n.parentElement && n.parentElement.closest(KEEP)) && x95.t(v) !== v) l.push(n); } l.forEach(function (n) { n.replaceWith(D.createTextNode(n.nodeValue)); }); D.querySelectorAll("[placeholder],[aria-label],[title]").forEach(function (e) { ["placeholder", "aria-label", "title"].forEach(function (a) { var v = e.getAttribute(a); if (v && /[a-z]{2}/i.test(v) && x95.t(v) !== v) e.setAttribute(a, v); }); }); }
  new MutationObserver(function () { if (ST.lang !== lang()) speak(); }).observe(H, { attributes: true, attributeFilter: ["lang", "dir"] }); ST.lang = lang();
  window.rzc = { partsOf: partsOf, render: render, send: send, stop: stop, state: ST, tell: tell, T: T, plain: plain, react: react, edit: edit, version: version, find: find };
  if (D.readyState !== "loading") watch(); else D.addEventListener("DOMContentLoaded", watch);
  start();
})();
/* ==== Academic-Home: Ramz's chat, Version 3 (Atkinson). Drawing only: no request to the server, no AI call.
   1. The first line of an answer (leadOf, from the pattern's lead.js) for answers that are whole when first drawn.
   2. The row above the message box: the newest answer's suggestions (the same buttons, pressed through), Latest messages,
      or what a made thing offers next. Only whole suggestions, then More.
   3. rz-mid and rz-slim on <html>, from the width left after the letter size setting. ==== */
(function () {
  "use strict";
  var D = document, H = D.documentElement;
  // The first line of an answer, set large. Pure: takes the first paragraph's words and says how many characters of it are the first line (0 = none).
  // more = anything follows this paragraph (another paragraph, list, table, card) or is still to come; whole = this paragraph has finished arriving
  var NOEND = /(?:^|[\s(])(?:e\.g|i\.e|etc|al|vs|cf|approx|no|nos|fig|figs|eq|dr|mr|mrs|ms|prof|st|vol|pp?|ed|eds|p\. ej|ej|sr|sra|dra|m|mme|mlle|env|art|cap|n|núm|nº|[A-Z]|\d+)\.$/i;
  function leadOf(t, more, whole) {
    t = String(t || ""); var s = t.replace(/\s+$/, ""), cjk = /[\u3040-\u30FF\u4E00-\u9FFF]/.test(s.slice(0, 12)), MAX = cjk ? 64 : 170, MIN = cjk ? 8 : 24;
    if (!s || /^(?:[\s>•]|[*+\-]\s|\d+[.)]\s)/.test(s)) return 0;
    var re = /[.!?\u061F\u06D4\u0964\u3002\uFF01\uFF1F]+["'”’»)\]]*/g, m, end = 0;
    while ((m = re.exec(s))) {
      var at = m.index + m[0].length, next = s.slice(at, at + 1), wide = /[\u3002\uFF01\uFF1F]/.test(m[0]);
      if (next && !wide && !/\s/.test(next)) continue;                                  // 0.9, example.org, a citation tag
      if (/^\.$/.test(m[0]) && NOEND.test(s.slice(0, at))) continue;                    // e.g., Dr., J.
      if (!next && !whole) return -1;                                                   // may go on: wait
      end = at; break;
    }
    if (!end) { if (!whole) return s.length > MAX ? 0 : -1; end = s.length; }
    if (end > MAX || end < MIN) return 0;                                               // too long to be a first line, or only "Yes."
    if (/[:\uFF1A]$/.test(s.slice(0, end))) return 0;                                   // it only introduces a list
    if (end >= s.length && !more) return whole ? 0 : -1;                                // one short sentence is the whole answer: ordinary size
    if ((s.slice(0, end).match(/\*\*/g) || []).length % 2) return 0;                    // bold words that run past the cut
    return end;
  }
  
  function $(id) { return D.getElementById(id); }
  var LANGS = ["es", "fr", "pt", "ar", "zh", "hi"];
  function lang() { try { return (window.x95 && x95.lang && x95.lang()) || H.lang || "en"; } catch (e) { return "en"; } }
  function T(s) { var i = LANGS.indexOf(lang()), w = window.RZCW && RZCW[s]; if (i >= 0 && w && w[i]) return w[i]; try { if (i >= 0 && window.x95 && x95.t) return x95.t(s); } catch (e) {} return s; }
  function zoom() { try { return _x76Zoom() || 1; } catch (e) { return 1; } }

  /* ---- 3. sizes ---- */
  function widths() {
    var w = (H.clientWidth || innerWidth) / zoom();
    H.classList.toggle("rz-mid", w <= 370); H.classList.toggle("rz-slim", w < 330);
    name();
  }
  // the mode stands beside Ramz's name where name, mode and arrow fit before the next button; where they don't, under the name
  function name() {
    var t = D.querySelector("#screen-ai .ai-top .ai-top-title.rz77"), lk = t && t.querySelector(".rz77-lock"); if (!lk || !t.getClientRects().length) return;
    var top = t.parentNode, tr = t.getBoundingClientRect(), rtl = getComputedStyle(t).direction === "rtl", room = Infinity;
    // every button on the row counts, the page's own ones too (Start again on slides, New draft on writing)
    [].forEach.call(top.querySelectorAll("button"), function (b) { if (!b.getClientRects().length || b.contains(t) || t.contains(b) || getComputedStyle(b).visibility === "hidden") return; var r = b.getBoundingClientRect();
      if (!rtl && r.left >= tr.left + 4) room = Math.min(room, r.left - tr.left); if (rtl && r.right <= tr.right - 4) room = Math.min(room, tr.right - r.right); });
    if (room === Infinity) return;
    var was = lk.classList.contains("rz3-two"); if (was) lk.classList.remove("rz3-two");
    // the far edge of what is drawn in the title (the star, the name and mode, the arrow), leaving out hidden helpers laid over it
    // measured by the words themselves, not their boxes: a box can be narrower than the words it holds
    var reach = function () { var m = 0, rg = D.createRange(); [].forEach.call(t.querySelectorAll("*"), function (c) { if (!c.getClientRects().length || c.closest(".hx") || getComputedStyle(c).position === "absolute" || getComputedStyle(c).visibility === "hidden") return;
        var r = c.getBoundingClientRect(); if (c.children.length === 0 && c.firstChild) { rg.selectNodeContents(c); var q = rg.getBoundingClientRect(); if (q.width) r = q; }
        m = Math.max(m, rtl ? tr.right - r.left : r.right - tr.left); }); return m; };
    var need = reach() + 8;
    // on a phone the mode always stands under the name, so the row is the same on every page and in every language
    var two = innerWidth < 700 || need > room - 4; lk.classList.toggle("rz3-two", two);
    // still too long under the name (long modes in Spanish and French on phones of 320): smaller letters, then a second line, never cut
    lk.classList.remove("rz3-tight", "rz3-wrap"); t.classList.remove("rz3-tight"); H.removeAttribute("data-rz3-wrap"); lk.style.maxWidth = ""; if (!two) return;
    var over = function () { return reach() > room - 4; };   // the pen's sign sits 11 inside its 44 area
    if (over()) { lk.classList.add("rz3-tight"); t.classList.add("rz3-tight"); if (over()) { lk.classList.add("rz3-wrap"); H.setAttribute("data-rz3-wrap", lk.textContent.trim()); var z = t.offsetWidth ? tr.width / t.offsetWidth : 1, lr = lk.getBoundingClientRect(), off = rtl ? tr.right - lr.right : lr.left - tr.left; lk.style.maxWidth = Math.max(40, Math.floor((room - 6 - off) / z)) + "px"; } }
  }

  /* ---- 1. the first line ---- */
  function splitAt(p, n) {
    // the first n characters of p's words become their own paragraph, with every mark inside them kept
    var w = D.createTreeWalker(p, NodeFilter.SHOW_TEXT), t, left = n, r = D.createRange();
    r.setStart(p, 0);
    while ((t = w.nextNode())) { if (t.length >= left) { r.setEnd(t, left); break; } left -= t.length; }
    if (!t) return;
    var lead = D.createElement("p"); lead.className = (p.className ? p.className + " " : "") + "rz-lead"; lead.appendChild(r.extractContents());
    var rest = p.textContent.replace(/^\s+/, ""); if (p.firstChild && p.firstChild.nodeType === 3) p.firstChild.nodeValue = p.firstChild.nodeValue.replace(/^\s+/, "");
    p.parentNode.insertBefore(lead, p); if (!rest) p.remove();
  }
  function leads() {
    var list = $("remyChatMessages"); if (!list) return;
    [].forEach.call(list.querySelectorAll("article.rzc-a:not(.rzc-on):not([data-rz3])"), function (a) {
      a.setAttribute("data-rz3", "1");
      if (a.getAttribute("data-rz3-live")) return;                                 // arrived while on the screen: ordinary size, so nothing changes size once seen
      var part = a.querySelector(":scope > .rzc-p.rzc-t"); if (!part || part !== a.querySelector(":scope > .rzc-p")) return;
      var bl = part.querySelector(":scope > .rzc-bl"), p = bl && bl.firstElementChild; if (!p || p.tagName !== "P" || p.classList.contains("rz-lead")) return;
      var more = !!(p.nextElementSibling || part.nextElementSibling && part.nextElementSibling.classList.contains("rzc-p"));
      var n = leadOf(p.textContent, more, true); if (n > 0) splitAt(p, n);
    });
    // the time goes to the end of the answer's foot
    [].forEach.call(list.querySelectorAll("article.rzc-a"), function (a) {
      var f = a.querySelector(":scope > .rzc-foot"), tm = [].filter.call(a.querySelectorAll(".rzc-tm"), function (n) { return !n.closest(".rzc-foot"); })[0]; if (!f || !tm) return;
      var my = f.querySelector(".rz3-time"); if (!my) { my = D.createElement("span"); my.className = "rz3-time"; my.setAttribute("translate", "no"); f.appendChild(my); }
      var t = tm.textContent.trim(); if (my.textContent !== t) my.textContent = t; if (!tm.classList.contains("rz3-tm-moved")) tm.classList.add("rz3-tm-moved");
    });
    // Full screen stands in the newest answer's foot, after More and before the time; it presses the answer's own Full screen button
    [].forEach.call(list.querySelectorAll("article.rzc-a"), function (a) {
      var f = a.querySelector(":scope > .rzc-foot"), g = a.querySelector(":scope > .rzc-grow"), mine = f && f.querySelector(".rz3-grow");
      var want = !!(f && g && !a.classList.contains("rzc-old") && !f.classList.contains("rzc-old") && !a.classList.contains("rzc-on"));
      if (!want) { if (mine) mine.remove(); a.classList.remove("rz3-has-grow"); return; }
      if (!mine) { mine = g.cloneNode(true); mine.removeAttribute("hidden"); mine.removeAttribute("data-rz"); mine.removeAttribute("data-f"); mine.classList.remove("x93-grow", "rzc-grow"); mine.classList.add("rz3-grow");
        mine.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); var o = a.querySelector(":scope > .rzc-grow"); if (o) o.click(); });
        var tm = f.querySelector(".rz3-time"); f.insertBefore(mine, tm || null); }
      else { var tm2 = f.querySelector(".rz3-time"); if (tm2 && mine.nextSibling !== tm2) f.insertBefore(mine, tm2); }
      a.classList.add("rz3-has-grow");
    });
    // an answer that is arriving now is marked, so its first line stays ordinary once it is whole
    [].forEach.call(list.querySelectorAll("article.rzc-a.rzc-on:not([data-rz3-live])"), function (a) { a.setAttribute("data-rz3-live", "1"); });
  }

  /* ---- 2. the row above the box ---- */
  var row = null, mo = null, busy = false;
  function box() { return $("aiComposer"); }
  function ensureRow() {
    var c = box(); if (!c) return null;
    if (!row || !row.isConnected) {
      row = D.createElement("div"); row.id = "rz3Row"; row.hidden = true;
      var b = c.querySelector(".ai-box"); c.insertBefore(row, b || c.firstChild);
    }
    var dn = $("rzcDown"); if (dn && dn.parentNode !== row) row.appendChild(dn);
    if (dn && !dn.querySelector(".rz3-lbl")) { var s = D.createElement("span"); s.className = "rz3-lbl"; dn.appendChild(s); }
    if (dn) { var l = dn.querySelector(".rz3-lbl"), t = T("Latest messages"); if (l.textContent !== t) l.textContent = t; if (dn.getAttribute("aria-label") !== t) dn.setAttribute("aria-label", t); }
    return row;
  }
  function typing() {
    var i = $("remyInput"), f = $("rzcFiles"), bar = $("rzcBar");
    return !!((i && i.value.trim()) || (f && !f.hidden && f.children.length) || (bar && !bar.hidden && bar.offsetHeight) || D.querySelector("#aiComposer .rzc-rec:not([hidden])"));
  }
  function newestNext() {
    var list = $("remyChatMessages"); if (!list) return null;
    var last = list.lastElementChild; while (last && last.offsetHeight === 0 && !last.classList.contains("rzc-next")) last = last.previousElementSibling;
    return last && last.classList.contains("remy-followups") && last.classList.contains("rzc-next") ? last : null;
  }
  function mirror(src) {
    // the same buttons, drawn in the row; a press goes to the real one, so every step works as it does today
    var old = row.querySelector(".remy-followups"); if (old) old.remove();
    var cp = src.cloneNode(true); cp.removeAttribute("id"); cp.setAttribute("data-rz3-of", src.getAttribute("data-of") || "");
    [].forEach.call(cp.querySelectorAll("[id]"), function (n) { n.removeAttribute("id"); });
    var real = [].slice.call(src.querySelectorAll("button")), mine = [].slice.call(cp.querySelectorAll("button"));
    mine.forEach(function (b, k) { b.addEventListener("click", function (e) { e.preventDefault(); e.stopPropagation(); if (real[k]) real[k].click(); }); });
    cp.setAttribute("data-rz3-len", String(src.innerHTML.length)); row.insertBefore(cp, row.firstChild);
    return cp;
  }
  function fit(cp) {
    var all = cp.querySelectorAll(".rzc-chip"), more = cp.querySelector(".rzc-chip-m"), open = more && more.getAttribute("aria-expanded") === "true";
    row.classList.toggle("rz3-all", !!open);
    // measure every button at its own width first, then set each class once
    var want = new Map(); [].forEach.call(all, function (b) { want.set(b, { gone: false, two: false, arrow: false }); b.classList.remove("rz3-gone", "rz3-two", "rz3-arrow"); });
    if (!open && more) {
      var W = row.clientWidth, gap = 7, used = more.offsetWidth, shown = 0, rest = [].filter.call(all, function (b) { return b !== more; });
      rest.forEach(function (b) { var w = b.offsetWidth; if (used + gap + w <= W) { used += gap + w; shown++; } else want.get(b).gone = true; });
      if (!shown && rest[0]) { want.get(more).arrow = true; want.get(rest[0]).gone = false; if (rest[0].offsetWidth + gap + 44 > W) want.get(rest[0]).two = true; }
    }
    want.forEach(function (v, b) { b.classList.toggle("rz3-gone", v.gone); b.classList.toggle("rz3-two", v.two); b.classList.toggle("rz3-arrow", v.arrow); if (v.arrow && !b.getAttribute("aria-label")) b.setAttribute("aria-label", b.textContent.trim()); });
  }
  // More opens over the messages: a 44 place keeps the box where it was, so nothing under the eye moves
  function hold(r) {
    var c = box(), open = !r.hidden && r.classList.contains("rz3-all"), sp = c && c.querySelector(":scope > .rz3-hold");
    if (!open || !c) { if (sp) sp.remove(); if (r.classList.contains("rz3-over")) { r.classList.remove("rz3-over"); ["left", "right", "bottom", "paddingLeft", "paddingRight", "maxHeight"].forEach(function (k) { r.style[k] = ""; }); } return; }
    if (!sp) { sp = D.createElement("div"); sp.className = "rz3-hold"; sp.setAttribute("aria-hidden", "true"); }
    if (sp.nextSibling !== r) c.insertBefore(sp, r);
    r.classList.add("rz3-over");
    var cs = getComputedStyle(c), cr = c.getBoundingClientRect(), sr = sp.getBoundingClientRect();
    r.style.left = "0px"; r.style.right = "0px"; r.style.paddingLeft = cs.paddingLeft; r.style.paddingRight = cs.paddingRight;
    r.style.bottom = Math.round(cr.bottom - (parseFloat(cs.borderBottomWidth) || 0) - sr.bottom) + "px";
    // the open list leaves part of the answer in sight: at most half the screen, and never within 140 of the row at the top
    var tp = D.querySelector("#screen-ai .ai-top"), tb = tp && tp.getClientRects().length ? tp.getBoundingClientRect().bottom : cr.top - innerHeight / 2, z = c.offsetWidth ? cr.width / c.offsetWidth : 1;
    var most = Math.max(2 * 45 + 16, Math.min(innerHeight / 2, sr.top - tb - 140));
    r.style.maxHeight = Math.round(most / z) + "px";
  }
  function draw() {
    if (busy) return; busy = true;
    try {
      var r = ensureRow(); if (!r) return;
      var dn = $("rzcDown"), far = dn && !dn.hidden, src = newestNext();
      // the chat's suggestions belong to the chat: on slides, a mind map, a quiz or writing the row stays away
      var inChat = true; try { inChat = typeof _aiTool !== "function" || _aiTool() === "chat"; } catch (e) {}
      if (!inChat) { far = false; src = null; }
      var list = $("remyChatMessages");
      if (list) [].forEach.call(list.querySelectorAll(".remy-followups.rzc-next"), function (n) { var on = n === src; if (n.classList.contains("rz3-moved") !== on) n.classList.toggle("rz3-moved", on); });
      var cp = r.querySelector(".remy-followups");
      if (far || !src || typing()) { if (cp) cp.remove(); cp = null; }
      else if (!cp || cp.getAttribute("data-rz3-of") !== (src.getAttribute("data-of") || "") || cp.getAttribute("data-rz3-len") !== String(src.innerHTML.length)) cp = mirror(src);
      var was = !r.hidden; r.hidden = !(far || cp);
      if (cp) fit(cp);
      hold(r);
      if (was === r.hidden) window.dispatchEvent(new Event("resize"));
    } finally { busy = false; }
  }
  /* ---- 4. flashcards: the line shows where you are, Home on the tray, Previous beside Listen once there is an earlier card ---- */
  var marks = null;
  function flash() { try { var s = typeof studyS !== "undefined" ? studyS : window.studyS; return s && s.kind === "flash" ? s : null; } catch (e) { return null; } }
  function wrapStudy() {
    if (typeof window._stHead !== "function" || window._stHead.rz3) return;
    var head = window._stHead, knew = window._stKnew;
    window._stHead = function (a, b, f) { head.apply(this, arguments); var s = flash(), bar = $("stBar"); if (s && bar && s.idx < s.order.length) bar.style.width = Math.round(100 * (s.idx + 1) / s.order.length) + "%"; studyBits(); try { counts(); } catch (e) {} };
    window._stHead.rz3 = 1;
    if (typeof knew === "function") window._stKnew = function (yes) { var s = flash(); if (s && s.flipped) { if (!s.rz3m || s.rz3o !== s.order) { s.rz3m = {}; s.rz3o = s.order; } s.rz3m[s.idx] = !!yes; } return knew.apply(this, arguments); };
  }
  function studyBack() {
    var s = flash(); if (!s || s.idx < 1) return;
    s.idx--; var m = s.rz3m && s.rz3o === s.order ? s.rz3m[s.idx] : undefined;
    if (m === true) s.knew = Math.max(0, s.knew - 1);
    else if (m === false) { var q = s.order[s.idx], k = s.missed.lastIndexOf(q); if (k >= 0) s.missed.splice(k, 1); }
    if (s.rz3m) delete s.rz3m[s.idx];
    try { _stRender(); } catch (e) {}
  }
  function studyBits() {
    var top = D.querySelector("#studySession .st-top"); if (!top) return;
    var home = top.querySelector(".rz3-st-home");
    if (!home) { home = D.createElement("button"); home.type = "button"; home.className = "rz3-st-home"; home.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h5v-6h4v6h5V9.5"/></svg>';
      home.addEventListener("click", function () { try { studyClose(); } catch (e) {} try { switchTab("home"); } catch (e) {} }); top.appendChild(home); }
    home.setAttribute("aria-label", T("Home")); home.title = T("Home");
    var s = flash(), say = D.querySelector("#stBody .st-card .st-say"), card = D.querySelector("#stBody .st-card"), prev = card && card.querySelector(".rz3-st-prev");
    if (!s || !card || s.idx < 1 || s.idx >= s.order.length) { if (prev) prev.remove(); return; }
    if (!prev) { prev = D.createElement("button"); prev.type = "button"; prev.className = "rz3-st-prev"; prev.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg><span></span>';
      prev.addEventListener("click", studyBack); }
    prev.querySelector("span").textContent = T("Previous");
    var row = card.querySelector(".rz3-st-row"); if (!row) { row = D.createElement("div"); row.className = "rz3-st-row"; }
    if (say) { if (say.parentNode !== row) { card.insertBefore(row, say); row.appendChild(say); } }
    else if (!row.parentNode) card.appendChild(row);
    if (prev.parentNode !== row) row.insertBefore(prev, row.firstChild);
  }
  /* ---- 5. writing: what Ramz wrote stands on paper (black Times New Roman on white) inside the answer, in every look ---- */
  var PAPER_SKIP = /\b(x93-grow|rzc-grow|chat-action-bar|chat-continue-btn|chat-thinking|ai-thinking|ai-think|ai-noted|remy-followups|rz3-paper)\b/;
  function paper() {
    var list = $("citeChatMessages"); if (!list) return;
    [].forEach.call(list.querySelectorAll(".chat-bubble-assistant:not(.chat-bubble-error):not(.chat-bubble-clarify)"), function (b) {
      if (b.querySelector(":scope > .rz3-paper")) return;
      var kids = [].slice.call(b.children).filter(function (k) { return k.tagName !== "BUTTON" && !PAPER_SKIP.test(k.className || "") && !k.hasAttribute("data-think"); });
      if (!kids.length) return;
      var w = D.createElement("div"); w.className = "rz3-paper rz-hand"; b.insertBefore(w, kids[0]);
      kids.forEach(function (k) { w.appendChild(k); });
    });
  }
  function paperWatch() {
    if (typeof window.renderCiteChatMessages !== "function" || window.renderCiteChatMessages.rz3) return;
    var f = window.renderCiteChatMessages; window.renderCiteChatMessages = function () { var r = f.apply(this, arguments); try { paper(); } catch (e) {} return r; }; window.renderCiteChatMessages.rz3 = 1; try { paper(); } catch (e) {}
  }
  var toolsSeen = false;
  function toolWatch() { if (toolsSeen) return; var ids = ["aiRemyPanel", "remySlidesView", "remyChatView", "aiQuizPanel", "aiCitePanel", "aiDeckPanel"], got = 0, m = new MutationObserver(function () { soon(); });
    ids.forEach(function (i) { var e = $(i); if (e) { got++; m.observe(e, { attributes: true, attributeFilter: ["style", "hidden"] }); } }); if (got) toolsSeen = true; }
  function studyWatch() { toolWatch(); paperWatch(); wrapStudy(); var st = $("studySession"); if (st && !st.rz3) { st.rz3 = 1; new MutationObserver(function () { studyBits(); }).observe($("stBody") || st, { childList: true }); } }

  /* ---- 6. the + sheet says what it is for, in the words the + button already has in each language ---- */
  function sheetHead() {
    var z = $("rzcSheet"); if (!z || z.hidden) return;
    var h = z.querySelector(".rz3-sheet-h"), plus = D.querySelector("#aiComposer .ai-plus"), w = T("Add a photo or a file");
    if (plus && plus.getAttribute("aria-label") !== w) plus.setAttribute("aria-label", w);
    [].forEach.call(z.querySelectorAll("[data-pick]"), function (b) {
      var n = [].slice.call(b.querySelectorAll("span, b, small")).filter(function (x) { return !x.children.length && x.textContent.trim(); }).pop();
      if (!n) return; if (!n.hasAttribute("data-rz3-en")) n.setAttribute("data-rz3-en", n.textContent.trim());
      var v = T(n.getAttribute("data-rz3-en")); if (n.textContent !== v) n.textContent = v;
    });
    if (!h) { h = D.createElement("p"); h.className = "rz3-sheet-h"; h.setAttribute("aria-hidden", "true"); z.insertBefore(h, z.firstChild); }
    if (h.textContent !== w) h.textContent = w;
    var c = $("aiComposer"); if (c) { var b = Math.max(0, Math.round(innerHeight - c.getBoundingClientRect().top)) + "px"; if (D.documentElement.style.getPropertyValue("--rz3-sheet-top") !== b) D.documentElement.style.setProperty("--rz3-sheet-top", b); }
  }
  var t = 0; function soon() { if (!t) t = requestAnimationFrame(function () { t = 0; leads(); draw(); try { sheetHead(); } catch (e) {} try { hints(); } catch (e) {} }); }

  /* ---- the count under the exam's and the flashcards' title, in the person's language (the words layer had no sentence for these two,
     so Arabic showed the English line with its number thrown to the far end) ---- */
  var CNT = [
    [/^(\d+) of (\d+) answered$/, { es: "{1} de {2} respondidas", fr: "{1} sur {2} répondues", pt: "{1} de {2} respondidas", ar: "تمت الإجابة عن {1} من {2}", zh: "已答 {1} / {2} 题", hi: "{2} में से {1} के उत्तर दिए" }],
    [/^Card (\d+) of (\d+)$/, { es: "Tarjeta {1} de {2}", fr: "Carte {1} sur {2}", pt: "Cartão {1} de {2}", ar: "البطاقة {1} من {2}", zh: "第 {1} 张卡片，共 {2} 张", hi: "कार्ड {1} / {2}" }]
  ];
  function counts() {
    var el = $("stSub"); if (!el) return;
    var now = el.textContent.trim(); if (now !== el.dataset.rz3out) el.dataset.rz3en = now;
    var en = el.dataset.rz3en || now, l = "en"; try { l = (window.x95 && x95.lang && x95.lang()) || H.lang || "en"; } catch (e) {}
    var out = en;
    if (l !== "en") CNT.forEach(function (c) { var m = c[0].exec(en); if (m && c[1][l]) out = c[1][l].replace("{1}", m[1]).replace("{2}", m[2]); });
    el.dataset.rz3out = out; if (out !== now) el.textContent = out;
  }
  /* ---- the words in an empty box are whole at every letter size: measured as drawn, so the app's zoomed letters count too.
     The room is taken from the box around it, never from the field itself, whose size can follow its own hint ---- */
  var HL = { remyInput: ["Ask Ramz anything", "Ask Ramz", "Ramz"], quizInput: ["Paste notes or type a topic", "Notes or a topic", "A topic"], deckInput: ["Your topic, in a few words", "Your topic", "Topic"], summarizeInput: ["Paste your notes", "Your notes", "Notes"], citeInput: ["Ask for a draft, or paste your work", "Ask for a draft", "Your work", "Draft"] }, probe = null, hx = false, HM = {}, hn = 0, hq = 0;
  // the one-word hints for the narrowest boxes, in every language the app speaks
  var HW = { Notes: ["Notas", "Notes", "Notas", "ملاحظات", "笔记", "नोट्स"], Topic: ["Tema", "Sujet", "Tema", "الموضوع", "主题", "विषय"], Draft: ["Borrador", "Brouillon", "Rascunho", "مسودة", "草稿", "ड्राफ़्ट"] };
  function TH(w) { var i = LANGS.indexOf(lang()); if (HW[w]) return i >= 0 && HW[w][i] ? HW[w][i] : w; return T(w); }
  function hintRoom(t) {
    // the field that holds the box is as wide as the room left beside the round buttons, whatever the hint says
    var bx = t.closest(".ai-box") || t.parentNode, fd = t.closest(".rzc-field") || bx, c = getComputedStyle(t), rtl = c.direction === "rtl", tr = t.getBoundingClientRect(), fr = fd.getBoundingClientRect(), s = t.offsetWidth ? tr.width / t.offsetWidth : 1;
    var fc = getComputedStyle(fd), pl = (parseFloat(c.paddingLeft) + parseFloat(c.borderLeftWidth)) * s, pr = (parseFloat(c.paddingRight) + parseFloat(c.borderRightWidth)) * s;
    var l0 = fr.left + (parseFloat(fc.paddingLeft) + parseFloat(fc.borderLeftWidth)) * s + pl, r0 = fr.right - (parseFloat(fc.paddingRight) + parseFloat(fc.borderRightWidth)) * s - pr, br = fr;
    [].forEach.call(bx.querySelectorAll("button"), function (b) { if (!b.getClientRects().length || getComputedStyle(b).visibility === "hidden") return; var q = b.getBoundingClientRect(); if (!q.width || q.bottom <= tr.top || q.top >= tr.bottom) return;
      if (!rtl && q.left > l0 + 8 && q.left < r0) r0 = q.left; if (rtl && q.right < r0 - 8 && q.right > l0) l0 = q.right; });
    return { room: r0 - l0 - 4, key: Math.round(br.width) + "|" + (H.getAttribute("data-text") || "") + "|" + (H.lang || "") };
  }
  function hints() {
    if (hx) return; hx = true;
    // two writers of one hint must never take turns: past 12 changes in two seconds, stop for a while
    var now = Date.now(); if (now - hq > 2000) { hq = now; hn = 0; } if (hn > 12) { hx = false; return; }
    try {
      Object.keys(HL).forEach(function (id) {
        var t = $(id); if (!t || !t.offsetWidth || !t.parentNode) return;
        var list = HL[id].map(TH), p = t.getAttribute("placeholder") || "", k = list.indexOf(p); if (k < 0) k = HL[id].indexOf(p); if (k < 0) return;
        var m = hintRoom(t), pick = HM[id] && HM[id].key === m.key ? HM[id].i : -1;
        if (pick < 0) {
          var c = getComputedStyle(t);
          if (!probe) { probe = D.createElement("span"); probe.setAttribute("aria-hidden", "true"); probe.style.cssText = "position:absolute;visibility:hidden;white-space:pre;left:-9999px;top:0;pointer-events:none"; }
          probe.style.font = c.font; probe.style.letterSpacing = c.letterSpacing; t.parentNode.appendChild(probe);
          for (pick = 0; pick < list.length - 1; pick++) { probe.textContent = list[pick]; if (probe.getBoundingClientRect().width <= m.room) break; }
          probe.remove(); HM[id] = { key: m.key, i: pick };
        }
        if (list[pick] !== p) { hn++; t.setAttribute("placeholder", list[pick]); t._hint = list[pick]; }
      });
    } finally { hx = false; }
  }
  /* laptop: Ramz's page stands 10 below the app's bar, as the side list does, and ends at the foot of the screen at every letter size */
  function railFix() {
    var s = $("screen-ai"); if (!s) return;
    var t = parseFloat(s.style.top), h = parseFloat(s.style.height), on = innerWidth >= 900 && isFinite(t) && isFinite(h) && H.classList.contains("rzc-stage");
    if (!on) { if (H.classList.contains("rz3-rail")) { H.classList.remove("rz3-rail"); H.style.removeProperty("--rz3-top"); H.style.removeProperty("--rz3-h"); } return; }
    var z = parseFloat(getComputedStyle(H).zoom) || 1, g = 10 / z, a = (Math.round((t + g) * 100) / 100) + "px", b = (Math.round((h - g) * 100) / 100) + "px";
    if (H.style.getPropertyValue("--rz3-top") !== a) H.style.setProperty("--rz3-top", a);
    if (H.style.getPropertyValue("--rz3-h") !== b) H.style.setProperty("--rz3-h", b);
    if (!H.classList.contains("rz3-rail")) H.classList.add("rz3-rail");
  }
  function start() {
    var list = $("remyChatMessages"), c = box(); if (!list || !c) return setTimeout(start, 400);
    ensureRow(); widths();
    mo = new MutationObserver(function (l) { if (l.some(function (m) { return m.type !== "attributes" || m.attributeName !== "class" || !/\brz3-moved\b/.test((m.target.className || "") + " " + (m.oldValue || "")); })) soon(); });
    mo.observe(list, { childList: true, subtree: true, attributes: true, attributeOldValue: true, attributeFilter: ["class", "aria-expanded"] });
    // the row's own changes are not news: only what happens elsewhere in the foot is
    new MutationObserver(function (l) { if (l.some(function (m) { return !(row && row.contains(m.target)) || m.target.id === "rzcDown"; })) soon(); }).observe(c, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class"] });
    D.addEventListener("input", function (e) { if (e.target && e.target.id === "remyInput") soon(); }, true);
    addEventListener("resize", function () { widths(); soon(); setTimeout(hints, 120); railFix(); });
    var sa = $("screen-ai"); if (sa) new MutationObserver(railFix).observe(sa, { attributes: true, attributeFilter: ["style"] }); railFix();
    var hb = []; Object.keys(HL).forEach(function (id) { var e = $(id); if (e) hb.push(e); });
    var ho = new MutationObserver(function () { if (!hx) requestAnimationFrame(hints); }); hb.forEach(function (e) { ho.observe(e, { attributes: true, attributeFilter: ["placeholder"] }); });
    new MutationObserver(function () { setTimeout(hints, 80); }).observe(H, { attributes: true, attributeFilter: ["data-text", "data-text-vp", "lang"] });
    if (D.fonts && D.fonts.ready) D.fonts.ready.then(hints);
    // a new mode or a new language under the name: measure it again
    var tp = D.querySelector("#screen-ai .ai-top"), nt = 0;
    if (tp) new MutationObserver(function () { if (!nt) nt = requestAnimationFrame(function () { nt = 0; name(); }); }).observe(tp, { childList: true, subtree: true, characterData: true });
    new MutationObserver(function () { name(); try { counts(); } catch (e) {} setTimeout(name, 300); }).observe(H, { attributes: true, attributeFilter: ["lang", "dir", "data-text", "data-text-vp"] });
    setTimeout(name, 600); if (D.fonts && D.fonts.ready) D.fonts.ready.then(name);
    new MutationObserver(function () { try { sheetHead(); } catch (e) {} }).observe(D.documentElement, { attributes: true, attributeFilter: ["class"] });
    // the study code can arrive later than this file: look every 2 s until it is wrapped and watched
    var sw = setInterval(function () { studyWatch(); if (window._stHead && window._stHead.rz3 && $("studySession") && $("studySession").rz3 && window.renderCiteChatMessages && window.renderCiteChatMessages.rz3) clearInterval(sw); }, 2000); studyWatch();
    soon();
  }
  if (D.readyState === "loading") D.addEventListener("DOMContentLoaded", start); else start();
})();
