const WE_FONTS = {
    calibri: "Calibri, Carlito, 'Segoe UI', Arial, sans-serif",
    cambria: "Cambria, Caladea, Georgia, serif",
    "times new roman": "'Times New Roman', 'Liberation Serif', Times, serif",
    arial: "Arial, 'Liberation Sans', Helvetica, sans-serif",
    "courier new": "'Courier New', 'Liberation Mono', monospace",
    georgia: "Georgia, serif",
    aptos: "Aptos, Calibri, Carlito, 'Segoe UI', sans-serif",
  },
  WE_HL = {
    yellow: "#FFFF00",
    green: "#00FF00",
    cyan: "#00FFFF",
    magenta: "#FF00FF",
    blue: "#0000FF",
    red: "#FF0000",
    darkBlue: "#000080",
    darkCyan: "#008080",
    darkGreen: "#008000",
    darkMagenta: "#800080",
    darkRed: "#800000",
    darkYellow: "#808000",
    darkGray: "#808080",
    lightGray: "#C0C0C0",
    black: "#000000",
  },
  WE_COLORS = [
    ["#000000", "Black"],
    ["#C00000", "Red"],
    ["#1F4E79", "Dark blue"],
    ["#2E75B6", "Blue"],
    ["#1E7B34", "Green"],
    ["#C55A11", "Orange"],
    ["#7030A0", "Purple"],
    ["#7F7F7F", "Grey"],
  ],
  WE_LOCK_WHY = {
    changes: "This paragraph has tracked changes, so it’s kept as it is — change it in Word.",
    comments: "This paragraph has comments, so it’s kept as it is — change it in Word.",
    field: "This is part of a table of contents or a field, so it’s kept as it is. Word updates it.",
    control: "This part is a content control, so it’s kept as it is — change it in Word.",
    controls: "This table has content controls, so it’s kept as it is — change it in Word.",
  };
let we = null,
  _weSaveTimer = null,
  _weSelRaf = 0,
  _weKeptSel = null;
function _weFresh() {
  return {
    file: null,
    name: "",
    isNew: !1,
    data: null,
    orig: {},
    assets: {},
    images: {},
    urls: {},
    undo: [],
    redo: [],
    typingAt: 0,
    lastKind: "",
    dirty: !1,
    saving: !1,
    savedAt: 0,
    uid: 1,
    nums: 0,
    view: "",
    zoom: 1,
    page: null,
    pageSet: null,
    numbers: null,
    tab: "home",
    pages: 1,
    ai: null,
    aiSrc: null,
    readK: 1.15,
    hfPlan: null,
    numfmt: null,
    ruler: null,
    tocAt: null,
    composing: !1,
    pinching: !1,
    pageSect: null,
    docId: "",
    design: "",
    restyle: null,
    styles0: null,
  };
}
function _weEsc(e) {
  return escapeHtml(String(null == e ? "" : e));
}
function _weFont(e) {
  const t = String(e || "").toLowerCase();
  return WE_FONTS[t] || (e ? "'" + String(e).replace(/['"<>;]/g, "") + "', " + WE_FONTS.calibri : "");
}
function _wePx(e) {
  return "calc(var(--wk) * " + ((4 * Number(e)) / 3).toFixed(2) + "px)";
}
function _weDoc() {
  return document.getElementById("weDoc");
}
function weFileChosen(e) {
  const t = e.target.files && e.target.files[0];
  ((e.target.value = ""), t && weOpen(t));
}
function weDragOver(e) {
  (e.preventDefault(), e.currentTarget.classList.add("over"));
}
function weDropped(e) {
  (e.preventDefault(), e.currentTarget.classList.remove("over"));
  const t = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
  t && weOpen(t);
}
async function weOpen(e, t) {
  if (!t) {
    if (!/\.(docx|doc|odt|rtf)$/i.test(e.name || "")) return void showToast("Choose a Word file (.docx or .doc).");
    if (e.size > 20971520) return void showToast("That file is over 20 MB — please make it smaller first.");
  }
  const n = document.getElementById("weOpenStatus");
  ((n.hidden = !1), (n.textContent = t ? "Starting a new document…" : "Opening " + e.name + "…"));
  const o = setTimeout(function () {
      n.textContent = "Still opening… our server is waking up. This can take up to a minute the first time.";
    }, 6e3),
    a = new FormData();
  let i;
  t || a.append("file", e, e.name);
  a.append("marks", "1");
  try {
    const e = await authFetch("/api/word/open", { method: "POST", body: a }, 12e4);
    if (
      ((i = await e.json().catch(function () {
        return {};
      })),
      !e.ok)
    )
      throw new Error(i.error || "This file couldn’t be opened — please try again.");
  } catch (e) {
    return (clearTimeout(o), (n.hidden = !0), void showToast(e));
  }
  if (
    (clearTimeout(o),
    (n.hidden = !0),
    (we = _weFresh()),
    (we.isNew = !!t),
    (we.name = t ? "Untitled document" : e.name.replace(/\.(docx|doc|odt|rtf)$/i, "")),
    (we.file = t ? null : e),
    i.docx)
  ) {
    const e = Uint8Array.from(atob(i.docx), function (e) {
      return e.charCodeAt(0);
    });
    ((we.file = new File([e], we.name + ".docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })),
      delete i.docx,
      showToast("This older Word file was made into a .docx — that’s what you’ll save."));
  }
  if (((we.data = i), _wxLoadRv(), (we.docId = _we57NewId()), !t))
    try {
      we.styles0 = JSON.parse(JSON.stringify(i.styles || {}));
    } catch (e) {}
  (await _weImagesFromData(i.blocks), _weShow(), _weRender(i.blocks), _weRememberOriginal(), _weStoreSoon());
}
const WE_BLANK = {
  sig: "",
  blocks: [],
  styles: {
    Normal: {
      name: "Normal",
      b: !1,
      i: !1,
      u: !1,
      sz: 11,
      f: "Cambria",
      c: null,
      caps: !1,
      align: "left",
      before: 0,
      after: 10,
      line: 1.15,
      left: 0,
      first: 0,
      next: null,
      list: null,
    },
    Title: {
      name: "Title",
      b: !1,
      i: !1,
      u: !1,
      sz: 26,
      f: "Calibri",
      c: "17365D",
      caps: !1,
      align: "left",
      before: 0,
      after: 15,
      line: 1,
      left: 0,
      first: 0,
      next: "Normal",
      list: null,
    },
    Subtitle: {
      name: "Subtitle",
      b: !1,
      i: !0,
      u: !1,
      sz: 12,
      f: "Calibri",
      c: "4F81BD",
      caps: !1,
      align: "left",
      before: 0,
      after: 10,
      line: 1.15,
      left: 0,
      first: 0,
      next: "Normal",
      list: null,
    },
    Heading1: {
      name: "heading 1",
      b: !0,
      i: !1,
      u: !1,
      sz: 14,
      f: "Calibri",
      c: "365F91",
      caps: !1,
      align: "left",
      before: 24,
      after: 0,
      line: 1.15,
      left: 0,
      first: 0,
      next: "Normal",
      list: null,
      ol: 0,
    },
    Heading2: {
      name: "heading 2",
      b: !0,
      i: !1,
      u: !1,
      sz: 13,
      f: "Calibri",
      c: "4F81BD",
      caps: !1,
      align: "left",
      before: 10,
      after: 0,
      line: 1.15,
      left: 0,
      first: 0,
      next: "Normal",
      list: null,
      ol: 1,
    },
    Heading3: {
      name: "heading 3",
      b: !0,
      i: !1,
      u: !1,
      sz: 11,
      f: "Calibri",
      c: "4F81BD",
      caps: !1,
      align: "left",
      before: 10,
      after: 0,
      line: 1.15,
      left: 0,
      first: 0,
      next: "Normal",
      list: null,
      ol: 2,
    },
    Caption: {
      name: "caption",
      b: !0,
      i: !1,
      u: !1,
      sz: 9,
      f: "Cambria",
      c: "4F81BD",
      caps: !1,
      align: "left",
      before: 0,
      after: 10,
      line: 1,
      left: 0,
      first: 0,
      next: "Normal",
      list: null,
    },
    TOCHeading: {
      name: "TOC Heading",
      b: !0,
      i: !1,
      u: !1,
      sz: 14,
      f: "Calibri",
      c: "365F91",
      caps: !1,
      align: "left",
      before: 24,
      after: 0,
      line: 1.15,
      left: 0,
      first: 0,
      next: "Normal",
      list: null,
    },
  },
  default: "Normal",
  offer: ["Normal", "Title", "Subtitle", "Heading1", "Heading2", "Heading3", "Caption", "TOCHeading"],
  lists: {},
  page: { w: 612, h: 792, ml: 90, mr: 90, mt: 72, mb: 72, hd: 36, fd: 36 },
  hf: [{ tp: !1, h: null, f: null, h1: null, f1: null }],
};
function weNew(e) {
  ((document.getElementById("weOpenStatus").hidden = !0),
    (we = _weFresh()),
    (we.isNew = !0),
    (we.name = "Untitled document"),
    (we.file = null),
    (we.data = JSON.parse(JSON.stringify(WE_BLANK))),
    (we.docId = _we57NewId()),
    _we57Start("string" == typeof e ? e : ""),
    _weShow(),
    _we57Fill() || _weRender(we.data.blocks),
    _weRememberOriginal(),
    _weStoreSoon());
  try {
    const e = _weDoc().firstElementChild;
    (e && _weCaretAt(e, !0), _weDoc().focus());
  } catch (e) {}
}
async function _weImagesFromData(e) {
  const t = [],
    n = function (e) {
      (e || []).forEach(function (e) {
        ((e.runs || []).forEach(function (e) {
          if (e.a && e.src) {
            const n = e.src;
            (delete e.src,
              t.push(
                fetch(n)
                  .then(function (e) {
                    return e.blob();
                  })
                  .then(function (t) {
                    we.images[e.a] = t;
                  })
                  .catch(function () {}),
              ));
          }
        }),
          (e.rows || []).forEach(function (e) {
            e.forEach(function (e) {
              n(e.blocks);
            });
          }));
      });
    };
  (n(e), await Promise.all(t));
}
function _weUrl(e, t) {
  return t ? ((we.urls[e] && we.urls[e].blob === t) || (we.urls[e] = { blob: t, url: URL.createObjectURL(t) }), we.urls[e].url) : "";
}

function weClose() {
  if (!we) return;
  if (!we.dirty && !we.savedAt && !we.kept57) we.drop57 = true;
  const file = document.getElementById("we58File"), ed = document.getElementById("wordEd");
  if (file) file.hidden = true;
  _we58hInert(false);
  wxPlusOff();
  wxShut();
  _weStoreNow().then(homeContinueRefresh);
  ed.hidden = true;
  document.documentElement.classList.remove("we-open");
  _weFloatHide();
  _weViewport(false);
  Object.keys(we.urls).forEach(function (k) {
    try {
      URL.revokeObjectURL(we.urls[k].url);
    } catch (e) {}
  });
  if (we.aloud) listenStop();
  we = null;
  _weDoc().innerHTML = "";
  document.getElementById("weSheets").innerHTML = "";
  _weFindClose();
  weAiClose();
  weGuideClose(true);
  weNavClose();
  _weResumeRefresh();
}
function _weViewport(e) {
  const t = window.visualViewport,
    n = document.getElementById("wordEd");
  if (t) {
    if (!e)
      return (
        t.removeEventListener("resize", _weVV),
        t.removeEventListener("scroll", _weVV),
        (n.style.height = ""),
        (n.style.transform = ""),
        n.classList.remove("we-kb"),
        _wxKb(false),
        void (_weKbWas = !1)
      );
    (t.addEventListener("resize", _weVV), t.addEventListener("scroll", _weVV), _weVV());
  }
}
let _weKbWas = !1,
  _weTall = [0, 0];
function _weVV() {
  const e = window.visualViewport,
    t = document.getElementById("wordEd");
  if (!e || !t || t.hidden || e.scale > 1.02) return;
  // the tallest this window has been at this width: some phones shrink the whole page for the keyboard, others only what is seen
  if (_weTall[0] !== window.innerWidth) _weTall = [window.innerWidth, 0];
  _weTall[1] = Math.max(_weTall[1], window.innerHeight);
  const n = _vz(),
    a = Math.round((e.offsetTop || 0) / n),
    gone = _weTall[1] - Math.min(e.height, window.innerHeight),
    i = gone > 120 && _wxKeyed(),
    hold = WX.plus || WX.wait;
  // while the tools stand in the keyboard's place the editor keeps its whole height, so nothing jumps as the keys slide away
  t.style.height = Math.round((hold ? window.innerHeight : e.height) / n) + "px";
  t.style.transform = a ? "translateY(" + a + "px)" : "";
  t.classList.toggle("we-kb", i && !WX.plus);
  _wxKb(i, Math.round(gone / n));
  i && !_weKbWas && setTimeout(_weCaretIntoView, 60);
  _weKbWas = i;
}
function _weCaretIntoView() {
  if (!we) return;
  const e = window.getSelection();
  if (!e.rangeCount || !_weDoc().contains(e.anchorNode)) return;
  let t = e.getRangeAt(0).getBoundingClientRect();
  if (!t || (!t.height && !t.top)) {
    const n = _weParaOf(e.anchorNode);
    t = n ? n.getBoundingClientRect() : null;
  }
  if (!t) return;
  const n = document.getElementById("weScroll"),
    o = n.getBoundingClientRect();
  if (o.height < 90) return;
  t.bottom > o.bottom - 24 ? (n.scrollTop += t.bottom - (o.bottom - 24) + 40) : t.top < o.top + 8 && (n.scrollTop -= o.top + 8 - t.top + 20);
}
function _weFit() {
  if (!we) return;
  const phone = _we60Phone();
  if (phone) {
    if (!we.z58 || we.z58.doc !== we.docId) _we58ZLoad();
    if (we.z58 && (we.z58.m === "pct" || we.z58.m === "pages")) we.z58 = { m: "width", p: 100, doc: we.docId };
    we.readK = 1.15 * (we.phoneK || 1);
  }
  _weFit314();
  if (phone) _we60Readable();
}
function _weStylesCss() {
  const e = we.data.styles || {},
    t = we.data.default,
    n = function (e) {
      const t = [
        "font-size:" + _wePx(e.sz || 11),
        "font-weight:" + (e.b ? 700 : 400),
        "font-style:" + (e.i ? "italic" : "normal"),
        "text-decoration:" + (e.u ? "underline" : "none"),
        "color:" + (e.c ? "#" + e.c : "#000"),
        "text-align:" + (e.align || "left"),
        "margin:" + _wePx(e.before || 0) + " 0 " + _wePx(e.after || 0),
        "padding-left:" + _wePx(Math.max(0, e.left || 0)),
        "text-indent:" + _wePx(e.first || 0),
        "line-height:" + (e.line > 0 ? Math.max(1, 1.17 * e.line).toFixed(3) : e.line < 0 ? _wePx(-e.line) : "1.2"),
      ];
      return (e.f && t.push("font-family:" + _weFont(e.f)), e.caps && t.push("text-transform:uppercase"), t.join(";"));
    };
  let o = "#weDoc .we-p,#weDoc .we-tl{" + n(e[t] || {}) + "}";
  (Object.keys(e).forEach(function (a) {
    if (a === t) return;
    const i = a.replace(/["\\]/g, "");
    o += '#weDoc .we-p[data-style="' + i + '"],#weDoc .we-tl[data-style="' + i + '"]{' + n(e[a]) + "}";
  }),
    (document.getElementById("weStyleCss").textContent = o));
}

function _weStyleOf(e) {
  return (we.data.styles || {})[e] || (we.data.styles || {})[we.data.default] || {};
}
function _weRender(e) {
  ((_weDoc().innerHTML =
    _weGroup315(e || [])
      .map(_weBlockHtml)
      .join("") || '<p class="we-p" data-style="' + _weEsc(we.data.default) + '"><br></p>'),
    _weRenumber(),
    _weCount());
}
function _weBlockHtml(e) {
  if ("table" === e.t) return _weTableHtml(e);
  if ("toc" === e.t || ("locked" === e.t && (e.lines || e.toc))) return _weTocHtml(e);
  if ("locked" === e.t)
    return (
      '<div class="we-locked" contenteditable="false" data-id="' +
      _weEsc(e.id) +
      '" data-why="' +
      _weEsc(e.why) +
      '" tabindex="0" role="note" aria-label="Kept as it is: ' +
      _weEsc(e.text.slice(0, 80)) +
      '">' +
      _weEsc(e.text) +
      "</div>"
    );
  const t = ['class="we-p' + (e.locked ? " we-lockp" : "") + '"', 'data-id="' + _weEsc(e.id) + '"', 'data-style="' + _weEsc(e.style || we.data.default) + '"'];
  (e.align && t.push('data-align="' + e.align + '"'),
    e.list && t.push('data-list="' + e.list.kind + '"', 'data-level="' + (e.list.level || 0) + '"', 'data-num="' + _weEsc(e.list.num || "") + '"'),
    e.sect && t.push('data-sect="1"', 'data-st="' + _weEsc(e.st || "nextPage") + '"'),
    e.kn && t.push('data-kn="1"'),
    e.kl && t.push('data-kl="1"'),
    e.pbb && t.push('data-pbb="1"'),
    t.push(..._wxPAttr(e)),
    e.locked && t.push('contenteditable="false"', 'data-why="' + _weEsc(e.locked) + '"', 'tabindex="0"'));
  const n = [];
  if (
    (e.ind && n.push("padding-left:" + _wePx(Math.max(0, e.ind[0])), "text-indent:" + _wePx(e.ind[1])),
    e.sp &&
      (n.push("margin:" + _wePx(e.sp[0] || 0) + " 0 " + _wePx(e.sp[1] || 0)),
      e.sp[2] && n.push("line-height:" + (e.sp[2] > 0 ? Math.max(1, 1.17 * e.sp[2]).toFixed(3) : _wePx(-e.sp[2])))),
    n.length && t.push('style="' + n.join(";") + '"'),
    e.locked)
  )
    return "<p " + t.join(" ") + ">" + (_weEsc(e.text) || "&nbsp;") + "</p>";
  const o = _wxRuns(e.runs);
  return "<p " + t.join(" ") + ">" + (o || "<br>") + "</p>";
}
function _weRunHtml(e) {
  if (e.a) return _weAtomHtml(e);
  const t = [];
  if (("b" in e && t.push("font-weight:" + (e.b ? 700 : 400)), "i" in e && t.push("font-style:" + (e.i ? "italic" : "normal")), "u" in e || "s" in e)) {
    const n = [];
    (e.u && n.push("underline"), e.s && n.push("line-through"), t.push("text-decoration:" + (n.join(" ") || "none")));
  }
  (e.sz && t.push("font-size:" + _wePx(e.sz)),
    e.f && t.push("font-family:" + _weFont(e.f)),
    e.c && t.push("color:#" + e.c),
    e.hl && t.push("background:" + (WE_HL[e.hl] || "transparent")),
    e.caps && t.push("text-transform:uppercase"));
  const n = _weEsc(e.x).replace(/\n/g, "<br>");
  let o =
    '<span data-o="' +
    _weEsc(e.o) +
    '"' +
    (e.dc ? ' data-c="' + _weEsc(e.dc) + '"' : "") +
    (t.length ? ' style="' + t.join(";") + '"' : "") +
    ">" +
    n +
    "</span>";
  return (
    "sup" === e.va ? (o = "<sup>" + o + "</sup>") : "sub" === e.va && (o = "<sub>" + o + "</sub>"),
    e.h && /^(https?:|mailto:|#)/i.test(String(e.h).trim()) && (o = '<a href="' + _weEsc(e.h) + '" class="we-a">' + o + "</a>"),
    o
  );
}
function _weAtomHtml(e) {
  const t = 'data-a="' + _weEsc(e.a) + '"';
  if ("img" === e.k && we.images[e.a]) {
    const n = e.w ? "width:" + _wePx(e.w) + ";" : "";
    return (
      '<span class="we-atom we-img" contenteditable="false" ' +
      t +
      '><img src="' +
      _weUrl(e.a, we.images[e.a]) +
      '" alt="A picture in the document" draggable="false" style="' +
      n +
      '"></span>'
    );
  }
  if ("math" === e.k && e.m) return _wxEqHtml(WXQ.clean(e.m), { a: e.a, line: e.line, keep: !e.e });
  return "note" === e.k
    ? '<span class="we-atom we-note" contenteditable="false" ' + t + ' title="Footnote ' + _weEsc(e.label) + '"><sup>' + _weEsc(e.label) + "</sup></span>"
    : "break" === e.k
      ? '<span class="we-atom we-break' + ("Page break" === e.label ? " we-pbreak" : "") + '" contenteditable="false" ' + t + ">" + _weEsc(e.label) + "</span>"
      : "field" === e.k && e.seq
        ? '<span class="we-atom we-seq" contenteditable="false" ' +
          t +
          ' data-seq="' +
          _weEsc(e.seq) +
          '" data-n0="' +
          _weEsc(e.label) +
          '">' +
          _weEsc(e.label) +
          "</span>"
        : '<span class="we-atom we-chip we-k-' +
          _weEsc(e.k || "chip") +
          '" contenteditable="false" ' +
          t +
          ' title="Kept as it is">' +
          _weEsc(e.label || "•") +
          "</span>";
}

function _weRenumber() {
  const e = we.data.lists || {},
    t = {};
  (_weDoc()
    .querySelectorAll(".we-p[data-list]")
    .forEach(function (n) {
      const o = n.dataset.num || "",
        a = Math.max(0, Math.min(8, parseInt(n.dataset.level, 10) || 0));
      if ((n.style.setProperty("--wl", a), "bullet" === n.dataset.list)) return void (n.dataset.n = ["•", "◦", "▪"][a % 3]);
      const i = t[o] || (t[o] = []),
        s = (e[o] || {})[String(a)] || [["decimal", "lowerLetter", "lowerRoman"][a % 3], "%" + (a + 1) + ".", 1];
      i[a] = (null == i[a] ? (s[2] || 1) - 1 : i[a]) + 1;
      for (let e = a + 1; e < 9; e++) i[e] = null;
      n.dataset.n = String(s[1] || "%" + (a + 1) + ".").replace(/%(\d)/g, function (t, n) {
        const a = Number(n) - 1,
          r = ((e[o] || {})[String(a)] || [s[0]])[0];
        return _weNumText(null == i[a] ? 1 : i[a], r);
      });
    }),
    _weSeqNumber());
}
function _weNumText(e, t) {
  if ("lowerLetter" === t || "upperLetter" === t) {
    let n = "",
      o = e;
    for (; o > 0;) (o--, (n = String.fromCharCode(97 + (o % 26)) + n), (o = Math.floor(o / 26)));
    return "upperLetter" === t ? n.toUpperCase() : n;
  }
  if ("lowerRoman" === t || "upperRoman" === t) {
    let n = "",
      o = e;
    return (
      [
        [1e3, "m"],
        [900, "cm"],
        [500, "d"],
        [400, "cd"],
        [100, "c"],
        [90, "xc"],
        [50, "l"],
        [40, "xl"],
        [10, "x"],
        [9, "ix"],
        [5, "v"],
        [4, "iv"],
        [1, "i"],
      ].forEach(function (e) {
        for (; o >= e[0];) ((n += e[1]), (o -= e[0]));
      }),
      "upperRoman" === t ? n.toUpperCase() : n
    );
  }
  return String(e);
}
function _weCount() {
  const e = _wxLive(_weDoc()).trim(),
    t = e ? e.split(/\s+/).length : 0;
  ((document.getElementById("weWords").textContent = t.toLocaleString() + " word" + (1 === t ? "" : "s")),
    we && we.words !== t && ((we.words = t), _weSavedLabel()),
    _wePagSoon());
}
function _weFmt(e, t) {
  const n = { o: null, b: null, i: null, u: null, s: null, c: null, h: null, va: null, f: null, z: null, hl: null },
    o = {};
  for (let a = e.parentNode; a && a !== t; a = a.parentNode) {
    if (1 !== a.nodeType) continue;
    const e = a.tagName,
      t = a.style;
    if ((!o.o && a.dataset && a.dataset.o && ((n.o = a.dataset.o), (o.o = 1)), !o.b))
      if ("B" === e || "STRONG" === e) ((n.b = !0), (o.b = 1));
      else if (t && t.fontWeight) {
        const e = t.fontWeight;
        ((n.b = "bold" === e || "bolder" === e || Number(e) >= 600), (o.b = 1));
      }
    o.i || ("I" === e || "EM" === e ? ((n.i = !0), (o.i = 1)) : t && t.fontStyle && ((n.i = "normal" !== t.fontStyle), (o.i = 1)));
    const i = (t && (t.textDecorationLine || t.textDecoration)) || "";
    (o.u || ("U" === e ? ((n.u = !0), (o.u = 1)) : i && ((n.u = -1 !== i.indexOf("underline")), (o.u = 1))),
      o.s || ("S" === e || "STRIKE" === e || "DEL" === e ? ((n.s = !0), (o.s = 1)) : i && ((n.s = -1 !== i.indexOf("line-through")), (o.s = 1))),
      o.c ||
        ("FONT" === e && a.getAttribute("color")
          ? ((n.c = _weHex(a.getAttribute("color"))), (o.c = 1))
          : a.dataset && a.dataset.c
            ? ((n.c = a.dataset.c), (o.c = 1))
            : a.dataset && a.dataset.o
              ? (o.c = 1)
              : t && t.color && "SPAN" === e && ((n.c = _weHex(t.color)), (o.c = 1))),
      !o.h && "A" === e && a.getAttribute("href") && ((n.h = a.getAttribute("href")), (o.h = 1)),
      o.va || ("SUP" !== e && "SUB" !== e) || ((n.va = "SUP" === e ? "sup" : "sub"), (o.va = 1)),
      a.dataset &&
        (!o.f && a.dataset.f && ((n.f = a.dataset.f), (o.f = 1)),
        !o.z && a.dataset.z && ((n.z = Number(a.dataset.z) || null), (o.z = 1)),
        !o.hl && a.dataset.hl && ((n.hl = "none" === a.dataset.hl ? "" : a.dataset.hl), (o.hl = 1))));
  }
  return n;
}
function _weHex(e) {
  let t = (e = String(e || "").trim()).match(/^#?([0-9a-f]{6})$/i);
  return t
    ? t[1].toUpperCase()
    : ((t = e.match(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i)),
      t
        ? (t[1] + t[1] + t[2] + t[2] + t[3] + t[3]).toUpperCase()
        : ((t = e.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i)),
          t
            ? [t[1], t[2], t[3]]
                .map(function (e) {
                  return Number(e).toString(16).padStart(2, "0");
                })
                .join("")
                .toUpperCase()
            : null));
}

function _weRememberOriginal() {
  ((we.orig = {}),
    _weDoc()
      .querySelectorAll(".we-p[data-id]")
      .forEach(function (e) {
        we.orig[e.dataset.id] = JSON.stringify(_weP(e));
      }),
    _weDoc()
      .querySelectorAll(".we-tbl")
      .forEach(function (e) {
        e.querySelectorAll(":scope > table > tbody > tr > td > .we-cell").forEach(function (t) {
          we.orig[e.dataset.id + "|" + t.dataset.cell] = JSON.stringify(_weItems(t));
        });
      }));
}
function _weNormalize() {
  const e = function (e) {
    let t = [];
    const n = function (n) {
      if (!t.length) return;
      const o = document.createElement("p");
      ((o.className = "we-p"),
        (o.dataset.style = we.data.default),
        e.insertBefore(o, n),
        t.forEach(function (e) {
          o.appendChild(e);
        }),
        (t = []));
    };
    if (
      (Array.prototype.slice.call(e.childNodes).forEach(function (o) {
        if (1 === o.nodeType && (o.classList.contains("we-p") || o.classList.contains("we-tbl") || o.classList.contains("we-locked"))) n(o);
        else {
          if (1 === o.nodeType && ("DIV" === o.tagName || "P" === o.tagName) && !o.className) {
            const t = document.createElement("p");
            for (t.className = "we-p", t.dataset.style = we.data.default; o.firstChild;) t.appendChild(o.firstChild);
            return (e.replaceChild(t, o), void n(t));
          }
          3 !== o.nodeType || o.nodeValue.trim() || t.length ? t.push(o) : e.removeChild(o);
        }
      }),
      n(null),
      !e.firstElementChild)
    ) {
      const t = document.createElement("p");
      ((t.className = "we-p"), (t.dataset.style = we.data.default), (t.innerHTML = "<br>"), e.appendChild(t));
    }
  };
  (e(_weDoc()), _weDoc().querySelectorAll('.we-cell[contenteditable="true"]').forEach(e));
}
function _weBindDoc() {
  const e = _weDoc();
  (e.addEventListener("beforeinput", function (e) {
    if (!we) return;
    const t = e.inputType;
    return "historyUndo" === t
      ? (e.preventDefault(), void weUndo())
      : "historyRedo" === t
        ? (e.preventDefault(), void weRedo())
        : "insertParagraph" === t
          ? (e.preventDefault(), _wxPre(e), (WXR.pre = null), _weSnap("enter"), void _weEnter())
          : _wxPre(e)
            ? void e.preventDefault()
            : void ("insertFromDrop" !== t && "deleteByDrag" !== t && "insertFromYank" !== t
              ? "insertFromPaste" !== t && _weSnap(/^insert(Text|CompositionText|ReplacementText)$/.test(t) ? "type" : /^delete/.test(t) ? "delete" : "format")
              : e.preventDefault());
  }),
    e.addEventListener("input", function (e) {
      we && (!e.isComposing && !we.composing && _wxPost(), _weNormalize(), _weChanged());
    }),
    e.addEventListener("paste", _wePaste),
    e.addEventListener("drop", function (e) {
      e.preventDefault();
      const t = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      t && /^image\//.test(t.type) && _weInsertPicture(t);
    }),
    e.addEventListener("dragstart", function (e) {
      e.preventDefault();
    }),
    e.addEventListener("keydown", _weKeys),
    e.addEventListener("click", _weClick),
    e.addEventListener("dblclick", function (e) {
      const t = e.target.closest(".we-eq");
      t && we && !t.dataset.keep && (e.preventDefault(), wxEq(t));
    }));
}
function _weKeys(e) {
  if (!we) return;
  const t = e.ctrlKey || e.metaKey,
    n = e.key.toLowerCase();
  if (t && "z" === n && !e.shiftKey) (e.preventDefault(), weUndo());
  else if (t && ("y" === n || ("z" === n && e.shiftKey))) (e.preventDefault(), weRedo());
  else if (t && "s" === n) (e.preventDefault(), weSave());
  else if (t && "k" === n) (e.preventDefault(), weLink());
  else if ("Tab" === e.key) {
    const t = _weSelParas();
    (e.preventDefault(),
      t.length &&
      t.every(function (e) {
        return e.dataset.list;
      })
        ? weIndent(e.shiftKey ? -1 : 1)
        : e.shiftKey || (_weSnap("type"), document.execCommand("insertText", !1, "\t")));
  }
}
function _weEnter() {
  const e = window.getSelection();
  if (!e.rangeCount) return;
  const t = e.getRangeAt(0);
  t.collapsed || t.deleteContents();
  const n = _weParaOf(t.startContainer);
  if (!n || n.classList.contains("we-lockp")) return;
  if (n.dataset.list && !_weHasWords(n))
    return (
      ["list", "level", "num", "n"].forEach(function (e) {
        delete n.dataset[e];
      }),
      n.style.removeProperty("--wl"),
      _weRenumber(),
      void _weChanged()
    );
  const o = document.createRange();
  (o.setStart(t.startContainer, t.startOffset), o.setEnd(n, n.childNodes.length));
  const a = o.extractContents(),
    i = document.createElement("p");
  if (
    ((i.className = "we-p"),
    ["style", "align", "list", "level", "num"].forEach(function (e) {
      null != n.dataset[e] && (i.dataset[e] = n.dataset[e]);
    }),
    n.getAttribute("style") && i.setAttribute("style", n.getAttribute("style")),
    (i.dataset.from = n.dataset.id || n.dataset.from || ""),
    i.dataset.from || delete i.dataset.from,
    i.appendChild(a),
    !_weHasWords(i))
  ) {
    const e = _weStyleOf(n.dataset.style).next;
    e && e !== n.dataset.style && (we.data.styles || {})[e] && ((i.dataset.style = e), i.removeAttribute("style"));
  }
  (_weFixEmpty(n), _weFixEmpty(i), n.parentNode.insertBefore(i, n.nextSibling), _wxEntered(n, i), _weCaretAt(i, !0), _weRenumber(), _weChanged());
}
function _weHasWords(e) {
  return !(!e.textContent.replace(/[\u200b\s]/g, "").length && !e.querySelector(".we-atom"));
}
function _weFixEmpty(e) {
  e.textContent.length || e.querySelector(".we-atom")
    ? e.querySelectorAll("span:empty, b:empty, i:empty, u:empty, a:empty, sup:empty, sub:empty, font:empty").forEach(function (e) {
        e.parentNode && e.parentNode.removeChild(e);
      })
    : (e.innerHTML = "<br>");
}
function _weCaretAt(e, t) {
  const n = window.getSelection(),
    o = document.createRange(),
    a = document.createTreeWalker(e, NodeFilter.SHOW_TEXT, null);
  let i = null;
  if (t) i = a.nextNode();
  else {
    let e;
    for (; (e = a.nextNode());) i = e;
  }
  (i ? o.setStart(i, t ? 0 : i.nodeValue.length) : o.setStart(e, t ? 0 : e.childNodes.length), o.collapse(!0), n.removeAllRanges(), n.addRange(o));
}
function _weParaOf(e) {
  for (let t = e; t && t !== document.body; t = t.parentNode) {
    if (1 === t.nodeType && t.classList.contains("we-p")) return t;
    if (1 === t.nodeType && ("weDoc" === t.id || t.classList.contains("we-cell"))) return null;
  }
  return null;
}
function _weSelParas() {
  const e = window.getSelection();
  if (!e.rangeCount) return [];
  const t = e.getRangeAt(0);
  if (!_weDoc().contains(t.commonAncestorContainer)) return [];
  const n = _weParaOf(t.startContainer);
  if (t.collapsed) return n ? [n] : [];
  const o = (n && n.parentNode) || _weDoc();
  return Array.prototype.filter.call(o.querySelectorAll(":scope > .we-p:not(.we-lockp)"), function (e) {
    return t.intersectsNode(e);
  });
}
function _wePaste(e) {
  if ((e.preventDefault(), !we)) return;
  const t = e.clipboardData,
    n =
      t &&
      Array.prototype.find.call(t.files || [], function (e) {
        return /^image\//.test(e.type);
      });
  if (n) return void _weInsertPicture(n);
  const o = ((t && t.getData("text/plain")) || "").replace(/\r\n?/g, "\n");
  o &&
    (_weSnap("paste"),
    (we.lastKind = "type"),
    (we.typingAt = Date.now()),
    o.split("\n").forEach(function (e, t) {
      (t && _weEnter(), e && document.execCommand("insertText", !1, e));
    }),
    _weChanged());
}
function _weKeep() {
  const e = window.getSelection();
  _weKeptSel = e.rangeCount && _weDoc().contains(e.getRangeAt(0).commonAncestorContainer) ? e.getRangeAt(0).cloneRange() : _weKeptSel;
}
function _weBack() {
  if (!_weKeptSel) return;
  const e = window.getSelection();
  (e.removeAllRanges(), e.addRange(_weKeptSel));
}
function weFormat(e) {
  if (we) {
    (_weBack(), _weSnap("format"));
    try {
      document.execCommand("styleWithCSS", !1, !1);
    } catch (e) {}
    (document.execCommand(e, !1, null), _weChanged(), _weToolState());
  }
}
function weSetStyle(e) {
  if (!we) return;
  _weBack();
  const t = _weSelParas();
  t.length &&
    (_weSnap("style"),
    t.forEach(function (t) {
      ((t.dataset.style = e), t.removeAttribute("style"));
    }),
    _weRenumber(),
    _weChanged(),
    _weToolState(),
    _weFocusDoc());
}
function weList(e) {
  if (!we) return;
  _weBack();
  const t = _weSelParas();
  if (t.length) {
    if (
      (_weSnap("list"),
      t.every(function (t) {
        return t.dataset.list === e;
      }))
    )
      t.forEach(function (e) {
        (["list", "level", "num", "n"].forEach(function (t) {
          delete e.dataset[t];
        }),
          e.style.removeProperty("--wl"));
      });
    else {
      let n = t[0].previousElementSibling;
      for (; n && !n.classList.contains("we-p");) n = n.previousElementSibling;
      const o = n && n.dataset.list === e ? n.dataset.num : "number" === e ? "new" + we.nums++ : "";
      t.forEach(function (t) {
        ((t.dataset.list = e), (t.dataset.level = t.dataset.level || "0"), (t.dataset.num = o || ""));
      });
    }
    (_weRenumber(), _weChanged(), _weToolState(), _weFocusDoc());
  }
}
function weIndent(e) {
  if (!we) return;
  _weBack();
  const t = _weSelParas().filter(function (e) {
    return e.dataset.list;
  });
  t.length
    ? (_weSnap("list"),
      t.forEach(function (t) {
        t.dataset.level = String(Math.max(0, Math.min(8, (parseInt(t.dataset.level, 10) || 0) + e)));
      }),
      _weRenumber(),
      _weChanged(),
      _weFocusDoc())
    : showToast("Levels are for lists — make it a list first.");
}
function weAlign(e) {
  if (!we) return;
  _weBack();
  const t = _weSelParas();
  t.length &&
    (_weSnap("align"),
    t.forEach(function (t) {
      t.dataset.align = e;
    }),
    _weChanged(),
    _weToolState(),
    _weMenusClose(),
    _weFocusDoc());
}
function weColor(e) {
  if (we) {
    (_weBack(), _weSnap("format"));
    try {
      document.execCommand("styleWithCSS", !1, !1);
    } catch (e) {}
    (document.execCommand("foreColor", !1, e), _weChanged(), _weMenusClose(), _weFocusDoc());
  }
}
function _weFocusDoc() {
  const e = window.getSelection();
  (e.rangeCount && _weDoc().contains(e.anchorNode)) || _weDoc().focus();
}

function weLink() {
  if (!we) return;
  _weKeep();
  const e = window.getSelection(),
    t = e.rangeCount ? e.anchorNode && (1 === e.anchorNode.nodeType ? e.anchorNode : e.anchorNode.parentNode).closest("a.we-a, a[href]") : null,
    n = document.getElementById("weLinkBackdrop"),
    o = document.getElementById("weLinkUrl"),
    a = document.getElementById("weLinkText");
  o.value = t ? t.getAttribute("href") : "";
  const i = e.rangeCount ? e.toString() : "";
  ((a.value = t ? t.textContent : i),
    (document.getElementById("weLinkTextRow").hidden = !!i || !!t),
    (document.getElementById("weLinkRemove").hidden = !t),
    (n.style.display = "flex"),
    setTimeout(function () {
      o.focus();
    }, 40));
}
function weLinkClose() {
  ((document.getElementById("weLinkBackdrop").style.display = "none"), _weBack());
}
function weLinkOk() {
  let e = document.getElementById("weLinkUrl").value.trim();
  if (!e) return void weLinkClose();
  /^(https?:|mailto:|tel:|#)/i.test(e) || (e = (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? "mailto:" : "https://") + e);
  const t = document.getElementById("weLinkText").value.trim();
  ((document.getElementById("weLinkBackdrop").style.display = "none"), _weBack(), _weSnap("link"));
  const n = window.getSelection();
  if (n.rangeCount && n.getRangeAt(0).collapsed) {
    const o = n.anchorNode && (1 === n.anchorNode.nodeType ? n.anchorNode : n.anchorNode.parentNode).closest("a[href]");
    if (o && _weDoc().contains(o)) o.setAttribute("href", e);
    else {
      const o = t || e.replace(/^mailto:|^tel:/i, "");
      document.execCommand("insertText", !1, o);
      const a = window.getSelection().getRangeAt(0),
        i = a.startContainer;
      if (3 === i.nodeType && a.startOffset >= o.length) {
        const t = document.createRange();
        (t.setStart(i, a.startOffset - o.length),
          t.setEnd(i, a.startOffset),
          n.removeAllRanges(),
          n.addRange(t),
          document.execCommand("createLink", !1, e),
          n.collapseToEnd());
      }
    }
  } else document.execCommand("createLink", !1, e);
  (_weDoc()
    .querySelectorAll("a[href]:not(.we-a)")
    .forEach(function (e) {
      e.classList.add("we-a");
    }),
    _weChanged());
}
function weLinkRemove() {
  ((document.getElementById("weLinkBackdrop").style.display = "none"), _weBack());
  const e = window.getSelection(),
    t = e.anchorNode && (1 === e.anchorNode.nodeType ? e.anchorNode : e.anchorNode.parentNode).closest("a[href]");
  if (!t) return;
  _weSnap("link");
  const n = document.createRange();
  (n.selectNodeContents(t), e.removeAllRanges(), e.addRange(n), document.execCommand("unlink", !1, null), _weChanged());
}
function wePicture() {
  (_weKeep(), document.getElementById("wePicInput").click());
}
function wePictureChosen(e) {
  const t = e.target.files && e.target.files[0];
  ((e.target.value = ""), t && _weInsertPicture(t));
}
function _weInsertPicture(e) {
  we &&
    (/^image\//.test(e.type)
      ? _peImageBlob(e)
          .then(function (e) {
            const t = "picture-" + we.uid++ + ("image/png" === e.type ? ".png" : ".jpg");
            return (
              (we.assets[t] = e),
              createImageBitmap(e).then(function (n) {
                const o = we.data.page || { w: 612, ml: 72, mr: 72 },
                  a = o.w - o.ml - o.mr,
                  i = Math.round(Math.min(a, 0.75 * n.width, 0.6 * a));
                (_weBack(), _weSnap("picture"));
                const s = document.createElement("span");
                ((s.className = "we-atom we-pic"),
                  (s.contentEditable = "false"),
                  (s.dataset.pic = t),
                  (s.dataset.w = String(i)),
                  (s.innerHTML = '<img src="' + _weUrl(t, e) + '" alt="A picture you added" draggable="false" style="width:' + _wePx(i) + '">'));
                const r = window.getSelection();
                let l = r.rangeCount && _weDoc().contains(r.getRangeAt(0).commonAncestorContainer) ? r.getRangeAt(0) : null;
                if (!l) {
                  const e = _weDoc().lastElementChild;
                  ((l = document.createRange()), l.selectNodeContents(e && e.classList.contains("we-p") ? e : _weDoc()), l.collapse(!1));
                }
                (l.deleteContents(), l.insertNode(s));
                const c = _weParaOf(s);
                if (c) {
                  const e = c.querySelector(":scope > br:last-child");
                  e && e.previousSibling;
                }
                (l.setStartAfter(s), l.collapse(!0), r.removeAllRanges(), r.addRange(l), _weChanged());
              })
            );
          })
          .catch(function () {
            showToast("That picture couldn't be read — try another one.");
          })
      : showToast("Choose a picture (JPG or PNG)."));
}
function _weClick(e) {
  if (!we) return;
  const t = e.target.closest(".we-atom"),
    n = e.target.closest(".we-lockp, .we-locked, .we-tbl-locked");
  if (!t && _wxMarkPress(e.target)) return;
  if ((e.target.closest(".we-toc") || _weTocBarHide(), n && !t && n.classList.contains("we-toc"))) return void _weTocBarShow(n);
  if (n && !t) return void showToast(WE_LOCK_WHY[n.dataset.why] || "This part is kept as it is.");
  if (t && /\bwe-(img|pic|eq)\b/.test(t.className)) return void _weSelectAtom(t);
  if (t)
    return void showToast(
      t.classList.contains("we-note") ? "A footnote mark — the footnote itself stays as it is." : "This is kept exactly as it is in the file.",
    );
  const o = e.target.closest("a[href]");
  o && (e.ctrlKey || e.metaKey) ? /^(https?:|mailto:)/i.test(o.getAttribute("href") || "") && window.open(o.href, "_blank", "noopener") : _weFloatHide();
}
function _weSelectAtom(atom) {
  _weFloatHide();
  atom.classList.add("sel");
  const bar = document.getElementById("weFloat"), pic = atom.classList.contains("we-pic"), b = (n, f) => '<button type="button" onclick="' + f + '">' + n + "</button>";
  bar.innerHTML = atom.classList.contains("we-eq") ? _wxEqBar(atom) : (pic ? b("Smaller", "wePicSize(0.8)") + b("Bigger", "wePicSize(1.25)") : "") + b("Describe", "we58AltText(document.getElementById('weFloat')._atom)") + b("Caption", "weCaptionOpen()") + b("Remove", "wePicRemove()");
  bar.hidden = false;
  bar._atom = atom;
  _wxPlace(bar, atom, true);
}
function _weFloatHide() {
  const e = document.getElementById("weFloat");
  e && ((e.hidden = !0), (e._atom = null));
  const t = _weDoc();
  t &&
    t.querySelectorAll(".we-atom.sel").forEach(function (e) {
      e.classList.remove("sel");
    });
}
function wePicSize(e) {
  const t = document.getElementById("weFloat")._atom;
  if (!t || !t.dataset.pic) return;
  const n = we.data.page || { w: 612, ml: 72, mr: 72 };
  _weSnap("picture");
  const o = Math.round(Math.max(36, Math.min(n.w - n.ml - n.mr, (Number(t.dataset.w) || 300) * e)));
  ((t.dataset.w = String(o)), (t.querySelector("img").style.width = _wePx(o)), _weChanged(), _weSelectAtom(t));
}
function wePicRemove() {
  const e = document.getElementById("weFloat")._atom;
  _wxAtomOut(e);
}
function _weSelSave() {
  const e = window.getSelection();
  if (!e.rangeCount) return null;
  const t = e.getRangeAt(0),
    n = _weDoc();
  if (!n.contains(t.startContainer)) return null;
  const o = _weParaOf(t.startContainer);
  if (!o) return null;
  const a = Array.prototype.slice.call(n.querySelectorAll(".we-p"));
  let i = 0;
  const s = document.createTreeWalker(o, NodeFilter.SHOW_TEXT, null);
  let r;
  for (; (r = s.nextNode());) {
    if (r === t.startContainer) return ((i += t.startOffset), [a.indexOf(o), i]);
    i += r.nodeValue.length;
  }
  return [a.indexOf(o), i];
}
function _weSelLoad(e) {
  if (!e) return;
  const t = _weDoc().querySelectorAll(".we-p")[e[0]];
  if (!t) return;
  const n = document.createTreeWalker(t, NodeFilter.SHOW_TEXT, null);
  let o,
    a = e[1];
  for (; (o = n.nextNode());) {
    if (a <= o.nodeValue.length) {
      const e = document.createRange();
      (e.setStart(o, a), e.collapse(!0));
      const t = window.getSelection();
      return (t.removeAllRanges(), void t.addRange(e));
    }
    a -= o.nodeValue.length;
  }
  _weCaretAt(t, !1);
}
const _weState = () => ({ html: _weDoc().innerHTML, sel: _weSelSave(), c: JSON.stringify(_wxRv().c) });
function _weSnap(e) {
  if (!we) return;
  if (_wxOn() && !/^(type|delete|enter|review|comment|compare)$/.test(e) && !WXR.old) WXR.old = _weDoc().innerHTML;
  const t = Date.now();
  ("type" === e || "delete" === e) && we.lastKind === e && t - we.typingAt < 1500
    ? (we.typingAt = t)
    : ((we.typingAt = t),
      (we.lastKind = e),
      we.undo.push(_weState()),
      we.undo.length > 120 && we.undo.shift(),
      (we.redo = []),
      _weHistoryButtons());
}
function weUndo() {
  if (!we || !we.undo.length) return;
  we.redo.push(_weState());
  const e = we.undo.pop();
  ((_weDoc().innerHTML = e.html), (_wxRv().c = JSON.parse(e.c)), (we.lastKind = ""), _weSelLoad(e.sel), _weAfterHistory());
}
function weRedo() {
  if (!we || !we.redo.length) return;
  we.undo.push(_weState());
  const e = we.redo.pop();
  ((_weDoc().innerHTML = e.html), (_wxRv().c = JSON.parse(e.c)), (we.lastKind = ""), _weSelLoad(e.sel), _weAfterHistory());
}
function _weAfterHistory() {
  WXR.old = WXR.pre = null;
  (_weFloatHide(), _weRenumber(), _weChanged(), _weToolState(), _wxList());
}

document.addEventListener("selectionchange", function () {
  we &&
    !document.getElementById("wordEd").hidden &&
    (cancelAnimationFrame(_weSelRaf),
    (_weSelRaf = requestAnimationFrame(function () {
      (_weToolState(), _weKeep());
    })));
});
let _weTidyTimer = null;
function _weChanged() {
  if (!we) return;
  WE58T.last = Date.now();
  we.dirty = true;
  if (WXR.old) _wxLate();
  _weHistoryButtons();
  _weSavedLabel();
  clearTimeout(_weTidyTimer);
  _weTidyTimer = setTimeout(function () {
    if (we) (_weRenumber(), _weCount(), WXR.edit || _wxList());
  }, 300);
  _weStoreSoon();
  if (_weDoc().querySelector(".we58-cite")) _we58CiteSoon();
  if (WE58Z.ov) _we58PvSoon();
  _we58A11ySoon();
  _we58nSoon();
}

function weRename(e) {
  we &&
    we.isNew &&
    ((we.name =
      String(e || "")
        .trim()
        .slice(0, 80) || "Untitled document"),
    _weChanged());
}
function _weStoreSoon() {
  (clearTimeout(_weSaveTimer), (_weSaveTimer = setTimeout(_weStoreNow, 800)));
}
function _weStoreNow() {
  if ((clearTimeout(_weSaveTimer), !we)) return Promise.resolve();
  const e = {
    id: _weSessionId(),
    name: we.name,
    isNew: we.isNew,
    file: we.file,
    data: we.data,
    html: _weDoc().innerHTML,
    orig: we.orig,
    assets: we.assets,
    images: we.images,
    uid: we.uid,
    nums: we.nums,
    at: Date.now(),
    dirty: we.dirty,
    page: we.page,
    pageSet: we.pageSet,
    numbers: we.numbers,
    view: "read" === we.view ? "" : we.view,
    hfPlan: we.hfPlan || null,
    numfmt: we.numfmt || null,
    guide: we.guide || null,
    docId: we.docId || "",
    savedAt: we.savedAt || 0,
    design: we.design || "",
    restyle: we.restyle || null,
    styles0: we.styles0 || null,
    words: (function () {
      try {
        return (document.getElementById("weDoc").innerText.match(/\S+/g) || []).length;
      } catch (e) {
        return 0;
      }
    })(),
  };
  return _weDb()
    .then(function (t) {
      return new Promise(function (n) {
        const o = t.transaction("sessions", "readwrite");
        (o.objectStore("sessions").put(e),
          (o.oncomplete =
            o.onerror =
            o.onabort =
              function () {
                n();
              }));
      });
    })
    .catch(function () {});
}
function _weSessionDrop() {
  return _weDb()
    .then(function (e) {
      return new Promise(function (t) {
        const n = e.transaction("sessions", "readwrite");
        (n.objectStore("sessions").delete(_weSessionId()),
          (n.oncomplete = n.onerror =
            function () {
              t();
            }));
      });
    })
    .catch(function () {});
}
function _weResumeRefresh() {
  const e = document.getElementById("weResume");
  e &&
    _weSessionGet().then(function (t) {
      !t || !t.dirty || Date.now() - t.at > 2592e6
        ? (e.hidden = !0)
        : ((e.hidden = !1),
          (document.getElementById("weResumeName").textContent = t.name + (t.isNew ? "" : ".docx")),
          (document.getElementById("weResumeSub").textContent = "last changed " + _peAgo(t.at)));
    });
}
function weResume() {
  _weSessionGet().then(function (e) {
    if (!e) return;
    ((we = _weFresh()),
      [
        "name",
        "isNew",
        "file",
        "data",
        "orig",
        "assets",
        "images",
        "uid",
        "nums",
        "page",
        "pageSet",
        "numbers",
        "view",
        "hfPlan",
        "numfmt",
        "guide",
        "docId",
        "design",
        "restyle",
        "styles0",
        "savedAt",
      ].forEach(function (t) {
        null != e[t] && (we[t] = e[t]);
      }),
      (we.dirty = !1 !== e.dirty || !e.docId),
      (we.kept57 = !0),
      we.docId || ((we.docId = _we57NewId()), (we.legacy57 = e.id)),
      _weShow());
    const t = _weDoc();
    ((t.innerHTML = e.html),
      t.querySelectorAll(".we-atom[data-a] img").forEach(function (e) {
        const t = e.closest(".we-atom").dataset.a;
        we.images[t] && (e.src = _weUrl(t, we.images[t]));
      }),
      t.querySelectorAll(".we-atom[data-pic] img").forEach(function (e) {
        const t = e.closest(".we-atom").dataset.pic;
        we.assets[t] && (e.src = _weUrl(t, we.assets[t]));
      }),
      _weRenumber(),
      _weCount(),
      _weSavedLabel());
  });
}
function weResumeDiscard() {
  askConfirm({
    title: "Discard these changes?",
    message: "The changes you made will be deleted. Your original file isn’t affected.",
    confirmLabel: "Discard",
  }).then(function (e) {
    e &&
      _weSessionDrop().then(function () {
        (_weResumeRefresh(), homeContinueRefresh());
      });
  });
}
function weSave() {
  if (!we || we.saving) return;
  _weNormalize();
  const e = { sig: (we.data && we.data.sig) || "", body: _weItems(_weDoc()) };
  (we.pageSet && (e.page = we.pageSet), we.numbers && (e.numbers = we.numbers), _wePlan315(e), _wxPlanRv(e));
  const t = new FormData();
  (we.file ? t.append("file", we.file, we.file.name || we.name + ".docx") : t.append("name", we.name || "Document"),
    t.append("plan", JSON.stringify(e)),
    _weDoc()
      .querySelectorAll(".we-pic[data-pic]")
      .forEach(function (e) {
        const n = e.dataset.pic;
        we.assets[n] &&
          !t.getAll("assets").some(function (e) {
            return e.name === n;
          }) &&
          t.append("assets", we.assets[n], n);
      }),
    (we.saving = !0),
    _weSavedLabel());
  const n = document.getElementById("weSaveBtn");
  n.disabled = !0;
  const o = document.getElementById("weProgress");
  ((o.hidden = !1), o.style.setProperty("--p", "6%"));
  const a = new XMLHttpRequest();
  (a.open("POST", API_BASE + "/api/word/save"),
    authToken && a.setRequestHeader("Authorization", "Bearer " + authToken),
    (a.responseType = "blob"),
    (a.timeout = 24e4),
    (a.upload.onprogress = function (e) {
      e.lengthComputable && o.style.setProperty("--p", Math.round(6 + (e.loaded / e.total) * 70) + "%");
    }),
    (a.upload.onload = function () {
      o.style.setProperty("--p", "84%");
    }));
  const i = function () {
    we && ((we.saving = !1), (n.disabled = !1), (o.hidden = !0), _weSavedLabel());
  };
  ((a.onload = function () {
    if ((i(), we)) {
      if (200 === a.status) {
        const e = a.response,
          t = we.file && !we.isNew ? we.name + " (edited).docx" : (we.name || "Document") + ".docx";
        return (
          saveFileAs(e, t),
          _fileReady(e, t, { kind: "docx", label: we.isNew ? "New Word document" : "Edited Word file" }, "Your Word file is ready"),
          (we.dirty = !1),
          (we.savedAt = Date.now()),
          _weSavedLabel(),
          _weStoreNow(),
          _weSavedSheet(e, t),
          void (we.wantPdf && ((we.wantPdf = !1), weSavedClose(!1), _weAsPdf(e, t)))
        );
      }
      a.response.text().then(function (e) {
        let t = {};
        try {
          t = JSON.parse(e);
        } catch (e) {}
        401 === a.status
          ? _weStoreNow().then(function () {
              (weClose(), clearToken(), showAuthScreenUI(), showToast("Please log in again — then open the Word editor to carry on. Your changes are kept."));
            })
          : showToast(t.error || "Saving the Word file failed — please try again.");
      });
    }
  }),
    (a.onerror = function () {
      (i(), we && (we.wantPdf = !1), showToast("No connection — your changes are kept. Try again when you’re online."));
    }),
    (a.ontimeout = function () {
      (i(), showToast("That took too long — please try again."));
    }),
    a.send(t));
}
function _weSavedSheet(e, t) {
  document.getElementById("weSavedName").textContent = t;
  const n = document.getElementById("weSavedShare"),
    o = _shareableFile(e, t);
  ((n.hidden = !o),
    (n.onclick = function () {
      o && navigator.share({ files: [o], title: t }).catch(function () {});
    }),
    (document.getElementById("weSavedAgain").onclick = function () {
      saveFileAs(e, t);
    }),
    (document.getElementById("weSavedPdf").onclick = function () {
      (weSavedClose(!1), _weAsPdf(e, t));
    }),
    (document.getElementById("weSavedRemy").onclick = function () {
      (weSavedClose(!0), _askRemyAbout(e, t));
    }),
    (document.getElementById("weSavedBackdrop").style.display = "flex"));
}
function weSavedClose(e) {
  ((document.getElementById("weSavedBackdrop").style.display = "none"), e && (we && (we.dirty = !1), weClose()));
}
function _weAsPdf(e, t) {
  const n = new FormData();
  (n.append("file", new File([e], t, { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" }), t),
    n.append("from", "docx"),
    n.append("to", "pdf"),
    showToast("Making a PDF…"),
    authFetch("/api/convert", { method: "POST", body: n }, 24e4)
      .then(function (e) {
        return e.ok
          ? e.blob().then(function (e) {
              const n = t.replace(/\.docx$/i, "") + ".pdf";
              (saveFileAs(e, n), _fileReady(e, n, { kind: "pdf", label: "Word file as a PDF" }, "Your PDF is ready"));
            })
          : e
              .json()
              .catch(function () {
                return {};
              })
              .then(function (e) {
                throw new Error(e.error || "That didn’t work — please try again.");
              });
      })
      .catch(function (e) {
        showToast(e);
      }));
}
function openWordEditor() {
  (switchTab("word-editor"), _weResumeRefresh());
}
function actOpenInWordEditor(e) {
  (openWordEditor(), weOpen(e));
}
window.addEventListener("resize", function () {
  we && !document.getElementById("wordEd").hidden && _weFit();
});
document.addEventListener("visibilitychange", function () {
  "hidden" === document.visibilityState && we && we.dirty && _weStoreNow();
});
document.addEventListener(
  "pointerdown",
  function (e) {
    we && !e.target.closest(".we-menu, [aria-controls]") && _weMenusClose();
  },
  !0,
);
_weBindDoc();

const WE_FONT_LIST = [
    "Aptos",
    "Calibri",
    "Cambria",
    "Arial",
    "Times New Roman",
    "Georgia",
    "Garamond",
    "Verdana",
    "Tahoma",
    "Trebuchet MS",
    "Century Gothic",
    "Courier New",
  ],
  WE_SIZES = [8, 9, 10, 10.5, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72],
  WE_HL_LIST = [
    ["yellow", "Yellow"],
    ["green", "Bright green"],
    ["cyan", "Turquoise"],
    ["magenta", "Pink"],
    ["blue", "Blue"],
    ["red", "Red"],
    ["darkBlue", "Dark blue"],
    ["darkCyan", "Teal"],
    ["darkGreen", "Green"],
    ["darkMagenta", "Violet"],
    ["darkRed", "Dark red"],
    ["darkYellow", "Dark yellow"],
    ["darkGray", "Grey"],
    ["lightGray", "Light grey"],
  ],
  WE_PAPERS = { A4: [595.3, 841.9], Letter: [612, 792], Legal: [612, 1008], A5: [419.5, 595.3] },
  WE_MARGINS = { Normal: [72, 72, 72, 72], Narrow: [36, 36, 36, 36], Moderate: [72, 54, 72, 54], Wide: [72, 144, 72, 144] },
  WE_GAP = 18,
  WE_AI_NAMES = {
    write: "Write",
    continue: "Continue writing",
    improve: "Improve it",
    shorter: "Make it shorter",
    longer: "Make it longer",
    simpler: "Make it simpler",
    formal: "More formal",
    friendly: "Friendlier",
    fix: "Fix spelling and grammar",
    paraphrase: "Paraphrase",
    academic: "Academic",
    confident: "Confident",
    plain: "Plain English",
    bullets: "As bullet points",
    prose: "As a paragraph",
    summarize: "Summarize",
    outline: "Make an outline",
    translate: "Translate",
    explain: "Explain it",
  },
  WE_LANGS = [
    "Spanish",
    "French",
    "Arabic",
    "Chinese",
    "Hindi",
    "Portuguese",
    "Bengali",
    "Russian",
    "Japanese",
    "German",
    "Korean",
    "Italian",
    "Turkish",
    "Indonesian",
    "Vietnamese",
    "Urdu",
    "Persian",
    "Swahili",
    "Dutch",
    "Polish",
    "Ukrainian",
    "Thai",
    "Filipino",
    "Malay",
    "Greek",
    "Hebrew",
    "Romanian",
    "Czech",
    "Swedish",
    "Hungarian",
    "Tamil",
    "Telugu",
    "Marathi",
    "Punjabi",
    "Gujarati",
    "Amharic",
    "Somali",
    "Hausa",
    "Yoruba",
    "Igbo",
    "Zulu",
    "Xhosa",
    "Afrikaans",
    "Twi",
    "Ewe",
    "Ga",
    "English",
  ];

function _weWide() {
  return window.innerWidth >= 900;
}
function _weWrapSel(e, t, n) {
  _weBack();
  const o = window.getSelection();
  if (!o.rangeCount) return !1;
  const a = o.getRangeAt(0);
  if (!_weDoc().contains(a.commonAncestorContainer)) return !1;
  const i = _weParaOf(a.startContainer);
  if (a.collapsed) {
    if (!i || i.classList.contains("we-lockp")) return !1;
    _weSnap("format");
    const s = document.createElement("span");
    (s.setAttribute("data-w314", ""),
      s.setAttribute("data-" + e, t),
      Object.keys(n).forEach(function (e) {
        s.style[e] = n[e];
      }),
      (s.textContent = "​"),
      a.insertNode(s));
    const r = document.createRange();
    return (r.setStart(s.firstChild, 1), r.collapse(!0), o.removeAllRanges(), o.addRange(r), (_weKeptSel = r.cloneRange()), _weChanged(), !0);
  }
  _weSnap("format");
  const s = 3 === a.commonAncestorContainer.nodeType ? a.commonAncestorContainer.parentNode : a.commonAncestorContainer,
    r = document.createTreeWalker(s, NodeFilter.SHOW_TEXT, null),
    l = [];
  let c;
  for (; (c = r.nextNode());) c.nodeValue.length && a.intersectsNode(c) && l.push(c);
  let u = null,
    d = null;
  if (
    (l.forEach(function (o) {
      if (!_weParaOf(o) || (o.parentNode.closest && o.parentNode.closest(".we-atom, .we-lockp, .we-locked"))) return;
      let i = 0,
        s = o.nodeValue.length;
      if ((o === a.startContainer && (i = a.startOffset), o === a.endContainer && (s = a.endOffset), i >= s)) return;
      let r = o;
      (s < r.nodeValue.length && r.splitText(s), i > 0 && (r = r.splitText(i)));
      const l = r.parentNode;
      let c;
      ("SPAN" === l.tagName && l.hasAttribute("data-w314") && 1 === l.childNodes.length
        ? (c = l)
        : ((c = document.createElement("span")), c.setAttribute("data-w314", ""), l.insertBefore(c, r), c.appendChild(r)),
        c.setAttribute("data-" + e, t),
        Object.keys(n).forEach(function (e) {
          c.style[e] = n[e];
        }),
        (u = u || r),
        (d = r));
    }),
    u)
  ) {
    const e = document.createRange();
    (e.setStart(u, 0), e.setEnd(d, d.nodeValue.length), o.removeAllRanges(), o.addRange(e), (_weKeptSel = e.cloneRange()));
  }
  return (_weChanged(), _wePagSoon(), !!u);
}
function weFontName(e) {
  we && e && (_weWrapSel("f", e, { fontFamily: _weFont(e) }), _weFocusDoc(), _weToolState());
}
function weFontSize(e) {
  ((e = Math.max(1, Math.min(400, Number(e) || 11))), we && (_weWrapSel("z", String(e), { fontSize: _wePx(e) }), _weFocusDoc(), _weToolState()));
}
function weGrow(e) {
  if (!we) return;
  _weBack();
  const t = _weSizeHere() || 11;
  let n = t;
  ((n =
    e > 0
      ? WE_SIZES.find(function (e) {
          return e > t;
        }) || Math.min(400, t + 12)
      : WE_SIZES.slice()
          .reverse()
          .find(function (e) {
            return e < t;
          }) || Math.max(1, t - 1)),
    weFontSize(n));
}
function _weSizeHere() {
  const e = window.getSelection();
  if (!e.rangeCount || !_weDoc().contains(e.anchorNode)) return null;
  let t = 3 === e.anchorNode.nodeType ? e.anchorNode.parentNode : e.anchorNode;
  const n = parseFloat(getComputedStyle(t).fontSize) || 0,
    o = parseFloat(getComputedStyle(document.getElementById("wePaper")).getPropertyValue("--wk")) || 1;
  return Math.round((((n / o) * 3) / 4) * 2) / 2;
}
function _weFontHere() {
  const e = window.getSelection();
  if (!e.rangeCount || !_weDoc().contains(e.anchorNode)) return "";
  const t = 3 === e.anchorNode.nodeType ? e.anchorNode.parentNode : e.anchorNode,
    n = String(getComputedStyle(t).fontFamily || "")
      .split(",")[0]
      .replace(/['"]/g, "")
      .trim();
  return (
    WE_FONT_LIST.find(function (e) {
      return e.toLowerCase() === n.toLowerCase();
    }) || ""
  );
}
function weHighlight(e) {
  if (we) {
    _weWrapSel("hl", e || "none", { background: (e && WE_HL[e]) || "transparent" });
    try {
      localStorage.setItem("mc_we_hl", e || "");
    } catch (e) {}
    (_weMenusClose(), _weFocusDoc());
  }
}
function weHighlightLast() {
  let e = "yellow";
  try {
    e = localStorage.getItem("mc_we_hl") || "yellow";
  } catch (e) {}
  weHighlight(e);
}
function weClearFmt() {
  if (!we) return;
  (_weBack(), _weSnap("format"));
  try {
    document.execCommand("styleWithCSS", !1, !1);
  } catch (e) {}
  document.execCommand("removeFormat", !1, null);
  const e = window.getSelection();
  if (e.rangeCount) {
    const t = e.getRangeAt(0);
    _weDoc()
      .querySelectorAll("span[data-w314]")
      .forEach(function (e) {
        t.intersectsNode(e) &&
          (["data-f", "data-z"].forEach(function (t) {
            e.removeAttribute(t);
          }),
          (e.style.fontFamily = ""),
          (e.style.fontSize = ""),
          e.hasAttribute("data-hl") && (e.setAttribute("data-hl", "none"), (e.style.background = "transparent")));
      });
  }
  (_weChanged(), _weToolState(), _weFocusDoc());
}
function weCase(e) {
  if (!we) return;
  _weBack();
  const t = window.getSelection();
  if (!t.rangeCount || t.getRangeAt(0).collapsed) return (showToast("Choose some words first."), void _weMenusClose());
  const n = t.getRangeAt(0);
  _weSnap("format");
  const o = 3 === n.commonAncestorContainer.nodeType ? n.commonAncestorContainer.parentNode : n.commonAncestorContainer,
    a = document.createTreeWalker(o, NodeFilter.SHOW_TEXT, null);
  let i,
    s = !0;
  const r = [];
  for (; (i = a.nextNode());) n.intersectsNode(i) && _weParaOf(i) && r.push(i);
  (r.forEach(function (t) {
    let o = 0,
      a = t.nodeValue.length;
    (t === n.startContainer && (o = n.startOffset), t === n.endContainer && (a = n.endOffset));
    const i = t.nodeValue.slice(o, a);
    let r = i;
    if ("upper" === e) r = i.toUpperCase();
    else if ("lower" === e) r = i.toLowerCase();
    else if ("title" === e)
      r = i.toLowerCase().replace(/(^|[\s(\-–—"'“‘])(\p{L})/gu, function (e, t, n) {
        return t + n.toUpperCase();
      });
    else if ("sentence" === e) {
      r = "";
      for (let e = 0; e < i.length; e++) {
        const t = i[e];
        /\p{L}/u.test(t) ? ((r += s ? t.toUpperCase() : t.toLowerCase()), (s = !1)) : ((r += t), /[.!?]/.test(t) && (s = !0));
      }
    }
    t.nodeValue = t.nodeValue.slice(0, o) + r + t.nodeValue.slice(a);
  }),
    _weMenusClose(),
    _weChanged());
}
function weSpacing(e) {
  if (!we) return;
  _weBack();
  const t = _weSelParas();
  t.length &&
    (_weSnap("format"),
    t.forEach(function (t) {
      ((t.dataset.ls = String(e)), (t.style.lineHeight = Math.max(1, 1.17 * e).toFixed(3)));
    }),
    _weMenusClose(),
    _weChanged(),
    _wePagSoon(),
    _weFocusDoc());
}
function weIndentP(e) {
  if (!we) return;
  _weBack();
  const t = _weSelParas();
  t.length &&
    (t.every(function (e) {
      return e.dataset.list;
    })
      ? weIndent(e)
      : (_weSnap("format"),
        t.forEach(function (t) {
          if (t.dataset.list) return;
          const n = null != t.dataset.ind ? Number(t.dataset.ind) || 0 : Math.round(((parseFloat(getComputedStyle(t).paddingLeft) || 0) / _weK()) * 0.75),
            o = Math.max(0, Math.min(432, 36 * Math.round((n + 36 * e) / 36)));
          ((t.dataset.ind = String(o)), (t.style.paddingLeft = _wePx(o)), (t.style.textIndent = "0"));
        }),
        _weChanged(),
        _wePagSoon(),
        _weFocusDoc()));
}

function _weNewTableHtml(e, t) {
  let n = '<div class="we-tbl we-tbl-new" contenteditable="false" data-new="1"><table><tbody>';
  for (let o = 0; o < e; o++) {
    n += "<tr>";
    for (let e = 0; e < t; e++)
      n +=
        '<td><div class="we-cell" data-cell="' +
        o +
        "." +
        e +
        '" contenteditable="true" role="textbox" aria-multiline="true" aria-label="Table cell, row ' +
        (o + 1) +
        ", column " +
        (e + 1) +
        '"><p class="we-p" data-style="' +
        _weEsc(we.data.default) +
        '"><br></p></div></td>';
    n += "</tr>";
  }
  return n + "</tbody></table></div>";
}
function weTableInsert(e, t) {
  if (!we) return;
  (_weMenusClose(), _weBack());
  const n = window.getSelection();
  let o = n.rangeCount ? _weParaOf(n.getRangeAt(0).startContainer) : null;
  (o && o.closest(".we-cell") && (o = o.closest(".we-tbl")), (o && _weDoc().contains(o)) || (o = _weDoc().lastElementChild), _weSnap("table"));
  const a = document.createElement("div");
  a.innerHTML = _weNewTableHtml(e, t);
  const i = a.firstChild;
  if ((o.parentNode.insertBefore(i, o.nextSibling), !i.nextElementSibling)) {
    const e = document.createElement("p");
    ((e.className = "we-p"), (e.dataset.style = we.data.default), (e.innerHTML = "<br>"), i.parentNode.appendChild(e));
  }
  const s = i.querySelector(".we-cell");
  (s.focus(), _weCaretAt(s.querySelector(".we-p"), !0), _weChanged(), _wePagSoon(), showToast("Table added — Tab moves to the next cell."));
}
function _weCellHere() {
  const e = window.getSelection();
  if (!e.rangeCount) return null;
  const t = e.anchorNode,
    n = t && (3 === t.nodeType ? t.parentNode : t);
  return n && n.closest ? n.closest(".we-cell") : null;
}

function _weRenameCells(e) {
  e.querySelectorAll(":scope > table > tbody > tr").forEach(function (e, t) {
    e.querySelectorAll(":scope > td > .we-cell").forEach(function (e, n) {
      ((e.dataset.cell = t + "." + n), e.setAttribute("aria-label", "Table cell, row " + (t + 1) + ", column " + (n + 1)));
    });
  });
}

function wePageBreak() {
  if (!we) return;
  _weBack();
  const e = window.getSelection(),
    t = e.rangeCount ? _weParaOf(e.getRangeAt(0).startContainer) : null;
  if (!t || t.closest(".we-cell")) return void showToast("Put the cursor where the new page starts.");
  (_weSnap("enter"), _weEnter());
  const n = _weParaOf(window.getSelection().getRangeAt(0).startContainer);
  (n && (n.dataset.pb = "1"), _weChanged(), _wePagSoon());
}
function weSymbol(e) {
  we && (_weBack(), _weSnap("type"), document.execCommand("insertText", !1, e), _weMenusClose(), _weChanged());
}
function weDate(e) {
  if (!we) return;
  const t = new Date(),
    n = t.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  weSymbol(
    "short" === e
      ? t.toLocaleDateString("en-GB")
      : "day" === e
        ? t.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" })
        : "iso" === e
          ? t.toISOString().slice(0, 10)
          : n,
  );
}
function _wePage() {
  return (we && (we.page || we.data.page)) || { w: 612, h: 792, ml: 72, mr: 72, mt: 72, mb: 72 };
}
function _wePageSet(e) {
  if (!we) return;
  const t = Object.assign({}, _wePage());
  ((we.pageSet = Object.assign({}, we.pageSet || {}, e.plan)),
    Object.assign(t, e.page),
    (we.page = t),
    _weMenusClose(),
    _weChanged(),
    _weFit(),
    _weLayoutState());
}
function wePaperSize(e) {
  const t = WE_PAPERS[e];
  if (!t) return;
  const n = _wePage().w > _wePage().h;
  (_wePageSet({ plan: { size: e, orient: n ? "landscape" : "portrait" }, page: { w: n ? t[1] : t[0], h: n ? t[0] : t[1] } }),
    showToast("Page size: " + e + "."));
}
function weOrient(e) {
  const t = _wePage(),
    n = Math.min(t.w, t.h),
    o = Math.max(t.w, t.h);
  _wePageSet({ plan: { orient: e }, page: "landscape" === e ? { w: o, h: n } : { w: n, h: o } });
}
function weMargins(e) {
  const t = WE_MARGINS[e];
  t && (_wePageSet({ plan: { margins: t.slice() }, page: { mt: t[0], mr: t[1], mb: t[2], ml: t[3] } }), showToast(e + " margins."));
}
function weNumbers(e) {
  we &&
    ((we.numbers = e || null),
    _weMenusClose(),
    _weChanged(),
    _wePaginate(),
    _weLayoutState(),
    showToast(e ? "Page numbers go on every page when you save." : "No page numbers."));
}
function _weLayoutState() {
  if (!we) return;
  const e = _wePage(),
    t = e.w > e.h,
    n =
      Object.keys(WE_PAPERS).find(function (t) {
        const n = WE_PAPERS[t];
        return Math.abs(Math.min(e.w, e.h) - n[0]) < 2 && Math.abs(Math.max(e.w, e.h) - n[1]) < 2;
      }) || "",
    o =
      Object.keys(WE_MARGINS).find(function (t) {
        const n = WE_MARGINS[t];
        return Math.abs(e.mt - n[0]) < 1 && Math.abs(e.mr - n[1]) < 1 && Math.abs(e.mb - n[2]) < 1 && Math.abs(e.ml - n[3]) < 1;
      }) || "",
    a = function (e, t) {
      document.querySelectorAll(e).forEach(function (e) {
        e.setAttribute("aria-checked", String(t(e)));
      });
    };
  (a("#weSizeMenu [data-v]", function (e) {
    return e.dataset.v === n;
  }),
    a("#weOrientMenu [data-v]", function (e) {
      return e.dataset.v === (t ? "landscape" : "portrait");
    }),
    a("#weMarginMenu [data-v]", function (e) {
      return e.dataset.v === o;
    }),
    a("#weNumMenu [data-v]", function (e) {
      return e.dataset.v === (we.numbers || "");
    }));
}
function _weK() {
  return parseFloat(document.getElementById("wePaper").style.getPropertyValue("--wk")) || 1;
}
function weView(name) {
  if (!we) return;
  const ed = document.getElementById("wordEd");
  if (WE58Z.ov && name !== "print") _we58PvClose();
  if (name === "focus") {
    ed.classList.add("we-focus");
    setTimeout(_weFit, 0);
    return _weFocusDoc();
  }
  if (name === "read" && we.view !== "read") we.before = we.view;
  we.view = name === "back" ? we.before || "print" : name;
  const read = we.view === "read";
  ed.classList.toggle("we-reading", read);
  ed.classList.remove("we-focus");
  _weDoc().contentEditable = read ? "false" : "true";
  document.getElementById("weReadBar").hidden = !read;
  if (read) (_weFindClose(), weAiClose());
  _weMenusClose();
  _weFit();
  try {
    localStorage.setItem(_wePhone() ? "mc_we_view_phone" : "mc_we_view2", read ? we.before || "" : we.view);
  } catch (e) {}
  wxPaint();
}
function weFocusExit() {
  document.getElementById("wordEd").classList.remove("we-focus");
  setTimeout(_weFit, 0);
}

function weReadSize(e) {
  we && ((we.readK = Math.max(0.8, Math.min(1.8, (we.readK || 1.15) + e))), _weFit());
}
function weReadColor(e) {
  const t = document.getElementById("wordEd");
  (["white", "sepia", "dark"].forEach(function (n) {
    t.classList.toggle("rd-" + n, n === e);
  }),
    document.querySelectorAll("#weReadBar [data-pc]").forEach(function (t) {
      t.setAttribute("aria-pressed", String(t.dataset.pc === e));
    }));
  try {
    localStorage.setItem("mc_we_page", e);
  } catch (e) {}
}

let _wePagRaf = 0;
function _wePagSoon() {
  (cancelAnimationFrame(_wePagRaf), (_wePagRaf = requestAnimationFrame(_wePaginate)));
}
function _wePageNo(e, t) {
  const n = document.getElementById("wePageNo");
  if (!n || !we) return;
  const o = document.getElementById("wePaper");
  if (((t = t || we.pages || 1), !o.classList.contains("paged"))) return ((n.textContent = ""), void (n.hidden = !0));
  if (!e) {
    const n = ((4 * _wePage().h) / 3) * _weK() + 18,
      a = window.getSelection();
    let i = null;
    if (a.rangeCount && _weDoc().contains(a.anchorNode)) {
      let e = a.getRangeAt(0).getBoundingClientRect();
      if (!e || (!e.top && !e.bottom)) {
        const t = _weParaOf(a.anchorNode);
        e = t ? t.getBoundingClientRect() : null;
      }
      e && (e.top || e.bottom) && (i = (e.top - o.getBoundingClientRect().top) / _weZ());
    }
    (null == i && (i = document.getElementById("weScroll").scrollTop + 40 - o.offsetTop), (e = Math.max(1, Math.min(t, Math.floor(Math.max(0, i) / n) + 1))));
  }
  ((n.hidden = !1), (n.textContent = "Page " + e + " of " + t));
}
function weCountOpen() {
  if (!we) return;
  const e = (_weDoc().innerText || "").replace(/​/g, ""),
    t = (e.trim().match(/\S+/g) || []).length,
    n = e.replace(/\n/g, "").length,
    o = e.replace(/\s/g, "").length,
    a = Array.prototype.filter.call(_weDoc().querySelectorAll(".we-p"), function (e) {
      return e.textContent.replace(/[​\s]/g, "").length;
    }).length,
    i = [
      ["Pages", String(we.pages || 1)],
      ["Words", t.toLocaleString()],
      ["Characters (no spaces)", o.toLocaleString()],
      ["Characters (with spaces)", n.toLocaleString()],
      ["Paragraphs", a.toLocaleString()],
      ["Time to read", Math.max(1, Math.round(t / 230)) + " min"],
      ["Time to speak", Math.max(1, Math.round(t / 130)) + " min"],
    ];
  ((document.getElementById("weCountList").innerHTML = i
    .map(function (e) {
      return '<div class="we-crow"><span>' + e[0] + "</span><b>" + e[1] + "</b></div>";
    })
    .join("")),
    (document.getElementById("weCountBackdrop").style.display = "flex"));
}
function weCountClose() {
  document.getElementById("weCountBackdrop").style.display = "none";
}
function weSpell() {
  if (!we) return;
  const e = _weDoc(),
    t = "true" !== e.getAttribute("spellcheck");
  e.setAttribute("spellcheck", String(t));
  wxPaint();
}
function weReadAloud() {
  if (we) {
    if (we.aloud) return ((we.aloud = !1), void listenStop());
    ((we.aloud = !0),
      Promise.resolve(
        listenPlay({
          key: "word",
          label: we.name,
          root: function () {
            return _weDoc();
          },
          onDone: function () {
            we && (we.aloud = !1);
          },
        }),
      ).then(function (e) {
        !1 === e && we && ((we.aloud = !1), showToast("Reading aloud isn’t available on this " + _deviceWord() + "."));
      }));
  }
}

function weNavClose() {
  const pages = document.getElementById("we58nPages");
  document.getElementById("weNav").hidden = true;
  document.getElementById("wordEd").classList.remove("we-nav-open");
  if (pages && pages.shadowRoot) pages.shadowRoot.replaceChildren();
  setTimeout(_weFit, 0);
}
// the contents list follows the writing
function _we58nSoon() {
  const nav = document.getElementById("weNav");
  if (!nav || nav.hidden || !nav.dataset.we58k) return;
  cancelAnimationFrame(WE58K.raf);
  clearTimeout(WE58K.t2);
  WE58K.t2 = setTimeout(function () {
    WE58K.raf = requestAnimationFrame(function () {
      if (WE58K.tab === "headings") _we58nHeadings();
      else if (WE58K.tab === "results") _we58nResults();
    });
  }, 400);
}
function _weNavGo(e) {
  const t = we && we.navHs && we.navHs[e];
  t && (t.scrollIntoView({ block: "start", behavior: "smooth" }), _weCaretAt(t, !0), _weWide() || weNavClose());
}
const WE_FIND = { hits: [], at: -1 };
function weFindOpen(e) {
  if (!we) return;
  const t = document.getElementById("weFind");
  ((t.hidden = !1), t.classList.toggle("repl", !!e));
  const n = window.getSelection(),
    o = document.getElementById("weFindQ");
  if (n.rangeCount && !n.getRangeAt(0).collapsed && _weDoc().contains(n.anchorNode)) {
    const e = n.toString();
    e.length < 80 && e.indexOf("\n") < 0 && (o.value = e);
  }
  (o.focus(), o.select(), weFindRun());
}
function _weFindClose() {
  const e = document.getElementById("weFind");
  (e && (e.hidden = !0), (WE_FIND.hits = []), (WE_FIND.at = -1));
  try {
    window.CSS && CSS.highlights && (CSS.highlights.delete("we-find"), CSS.highlights.delete("we-find-now"));
  } catch (e) {}
}
function weFindClose() {
  (_weFindClose(), _weFocusDoc());
}
function weFindRun() {
  if (!we) return;
  const e = document.getElementById("weFindQ").value;
  if (((WE_FIND.hits = []), e)) {
    const t = e.toLowerCase(),
      n = document.createTreeWalker(_weDoc(), NodeFilter.SHOW_TEXT, null);
    let o;
    for (; (o = n.nextNode());) {
      if (o.parentNode.closest && o.parentNode.closest(".we-atom")) continue;
      const n = o.nodeValue.toLowerCase();
      let a = n.indexOf(t);
      for (; a >= 0;) {
        const i = document.createRange();
        (i.setStart(o, a), i.setEnd(o, a + e.length), WE_FIND.hits.push(i), (a = n.indexOf(t, a + Math.max(1, e.length))));
      }
    }
  }
  ((WE_FIND.at = WE_FIND.hits.length ? 0 : -1), _weFindPaint(!0));
}
function _weFindPaint(e) {
  const t = WE_FIND.hits.length,
    n = document.getElementById("weFindQ").value;
  document.getElementById("weFindN").textContent = n ? (t ? WE_FIND.at + 1 + " of " + t : "Not found") : "";
  try {
    window.CSS &&
      CSS.highlights &&
      window.Highlight &&
      (CSS.highlights.set("we-find", new window.Highlight(...WE_FIND.hits)),
      CSS.highlights.set("we-find-now", new window.Highlight(...(t ? [WE_FIND.hits[WE_FIND.at]] : []))));
  } catch (e) {}
  if (e && t) {
    const e = WE_FIND.hits[WE_FIND.at].getBoundingClientRect(),
      t = document.getElementById("weScroll"),
      n = t.getBoundingClientRect();
    (e.top < n.top + 40 || e.bottom > n.bottom - 40) && (t.scrollTop += e.top - n.top - n.height / 3);
  }
}
function weFindStep(e) {
  const t = WE_FIND.hits.length;
  t && ((WE_FIND.at = (WE_FIND.at + e + t) % t), _weFindPaint(!0));
}
function _weFindKey(e) {
  "Enter" === e.key ? (e.preventDefault(), weFindStep(e.shiftKey ? -1 : 1)) : "Escape" === e.key && (e.preventDefault(), weFindClose());
}
function weReplaceOne() {
  if (!we || WE_FIND.at < 0) return;
  const e = WE_FIND.hits[WE_FIND.at],
    t = document.getElementById("weReplQ").value;
  (_weSnap("type"),
    (e.startContainer.nodeValue = e.startContainer.nodeValue.slice(0, e.startOffset) + t + e.startContainer.nodeValue.slice(e.endOffset)),
    _weChanged());
  const n = WE_FIND.at;
  (weFindRun(), WE_FIND.hits.length && ((WE_FIND.at = Math.min(n, WE_FIND.hits.length - 1)), _weFindPaint(!0)));
}
function weReplaceAll() {
  if (!we || !WE_FIND.hits.length) return;
  const e = document.getElementById("weReplQ").value,
    t = WE_FIND.hits.length;
  (_weSnap("type"),
    WE_FIND.hits
      .map(function (r) {
        return { n: r.startContainer, s: r.startOffset, x: r.endOffset };
      })
      .reverse()
      .forEach(function (t) {
        t.n.nodeValue = t.n.nodeValue.slice(0, t.s) + e + t.n.nodeValue.slice(t.x);
      }),
    _weChanged(),
    weFindRun(),
    showToast(t + " change" + (1 === t ? "" : "s") + " made."));
}

function weSavePdf() {
  we && ((we.wantPdf = !0), weSave());
}
function weAiOpen() {
  we &&
    (weGuideClose(!0),
    wxReview(false),
    (document.getElementById("weAi").hidden = !1),
    document.getElementById("wordEd").classList.add("we-ai-open"),
    _weKeep(),
    _weAiSource(),
    (we.ai && we.ai.busy) || _weAiShow("start"),
    setTimeout(_weFit, 0));
}
function weAiClose() {
  const e = document.getElementById("weAi");
  e && !e.hidden && ((e.hidden = !0), document.getElementById("wordEd").classList.remove("we-ai-open"), setTimeout(_weFit, 0));
}
function _weAiShow(e) {
  ["start", "busy", "result"].forEach(function (t) {
    document.getElementById("weAi" + t[0].toUpperCase() + t.slice(1)).hidden = t !== e;
  });
}
function _weAiSource() {
  const e = window.getSelection();
  let t = e.rangeCount && _weDoc().contains(e.getRangeAt(0).commonAncestorContainer) ? e.getRangeAt(0) : null;
  !t && _weKeptSel && _weDoc().contains(_weKeptSel.commonAncestorContainer) && (t = _weKeptSel);
  const n = { range: t ? t.cloneRange() : null, text: "", paras: [] };
  (t && !t.collapsed && (n.text = t.toString().replace(/​/g, "").trim()),
    t &&
      (n.paras = (function () {
        const e = window.getSelection();
        return (e.removeAllRanges(), e.addRange(t), _weSelParas());
      })()),
    (we.aiSrc = n));
  const o = document.getElementById("weAiWhat");
  return (
    o &&
      (o.textContent = n.text
        ? "Working on the words you chose (" + n.text.split(/\s+/).length + " words)."
        : n.paras.length && n.paras[0].textContent.trim()
          ? "Working on the paragraph with the cursor."
          : "Put the cursor in a paragraph — or choose some words — for the buttons below."),
    n
  );
}
function _weAiTextFor(e) {
  const t = we.aiSrc || _weAiSource(),
    n = (_weDoc().innerText || "").replace(/​/g, "").trim();
  if ("summarize" === e) return t.text || n;
  if ("continue" === e) {
    if (!t.range) return n.slice(-6e3);
    const e = document.createRange();
    return (e.setStart(_weDoc(), 0), e.setEnd(t.range.endContainer, t.range.endOffset), e.toString().replace(/​/g, "").trim().slice(-6e3) || n.slice(-6e3));
  }
  return t.text
    ? t.text
    : t.paras
        .map(function (e) {
          return e.textContent.replace(/​/g, "");
        })
        .join("\n\n")
        .trim();
}
async function weAiRun(e, t) {
  if (!we) return;
  if (we.ai && we.ai.busy) return;
  (document.getElementById("weAi").hidden && weAiOpen(), _weAiSource());
  const n = { action: e, title: we.name };
  if ("write" === e || "outline" === e) {
    if (((n.ask = document.getElementById("weAiAsk").value.trim()), !n.ask))
      return (
        showToast("outline" === e ? "Type what the document is about first." : "Type what Ramz should write first."),
        void document.getElementById("weAiAsk").focus()
      );
    n.text = (_weDoc().innerText || "").replace(/​/g, "").trim().slice(0, 4e3);
  } else if (((n.text = _weAiTextFor(e)), !n.text)) return void showToast("Put the cursor in a paragraph with words — or choose some words.");
  ("translate" === e && (n.lang = t || "French"),
    "write" === e && "function" == typeof _we71CiteOn && _we71CiteOn() && (n.cite = !0),
    (we.ai = { busy: !0, action: e, extra: t || null, body: n }),
    _weMenusClose(),
    (document.getElementById("weAiBusyText").textContent =
      "Ramz is " +
      ({
        write: "writing",
        continue: "writing on",
        summarize: "summarizing",
        outline: "outlining",
        translate: "translating into " + n.lang,
        explain: "explaining",
        fix: "checking the spelling and grammar",
      }[e] || "rewriting") +
      "…"),
    _weAiShow("busy"),
    n.cite && "function" == typeof _we71Busy && _we71Busy());
  let o = null,
    a = null;
  try {
    const e = await authFetch("/api/word/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(n) }, 12e4);
    ((o = await e.json().catch(function () {
      return {};
    })),
      e.ok || (a = o.error || "Ramz couldn’t do that — please try again."));
  } catch (e) {
    a = (e && e.message) || "No connection — try again when you’re online.";
  }
  if (!we) return;
  if (((we.ai.busy = !1), a)) return (_weAiShow("start"), void showToast(a));
  if ("function" == typeof _noteRemyMessageSpent)
    try {
      _noteRemyMessageSpent();
    } catch (e) {}
  ((we.ai.text = String(o.text || "")),
    "function" == typeof _we71Got && _we71Got(o),
    (document.getElementById("weAiTitle").textContent = WE_AI_NAMES[e] + ("translate" === e ? " into " + n.lang : "")),
    (document.getElementById("weAiOut").innerHTML =
      _weAiBlocks(we.ai.text)
        .map(function (e) {
          const t = "h1" === e.kind ? "h3" : "h2" === e.kind || "h3" === e.kind ? "h4" : "p";
          return (
            "<" +
            t +
            ' class="we-ao we-ao-' +
            e.kind +
            '">' +
            ("bullet" === e.kind ? "• " : "number" === e.kind ? e.n + ". " : "") +
            ("function" == typeof _we71Html ? _we71Html(e.text) : _weEsc(e.text)) +
            "</" +
            t +
            ">"
          );
        })
        .join("") + ("function" == typeof _we71After ? _we71After() : "")));
  const i =
    "write" !== e && "outline" !== e && "continue" !== e && "summarize" !== e && "explain" !== e && !(!we.aiSrc || (!we.aiSrc.text && !we.aiSrc.paras.length));
  ((document.getElementById("weAiReplace").hidden = !i),
    (document.getElementById("weAiInsert").textContent = i ? "Insert below" : "Insert"),
    _weAiShow("result"),
    document.getElementById(i ? "weAiReplace" : "weAiInsert").focus());
}
function _weAiBlocks(e) {
  const t = [];
  let n = 0;
  return (
    String(e || "")
      .replace(/\r/g, "")
      .split(/\n/)
      .forEach(function (e) {
        const o = e.replace(/\s+$/, "");
        if (!o.trim()) return void (n = 0);
        let a;
        (a = /^#\s+(.*)$/.exec(o))
          ? t.push({ kind: "h1", text: a[1] })
          : (a = /^##\s+(.*)$/.exec(o))
            ? t.push({ kind: "h2", text: a[1] })
            : (a = /^###+\s+(.*)$/.exec(o))
              ? t.push({ kind: "h3", text: a[1] })
              : (a = /^\s*[-*•]\s+(.*)$/.exec(o))
                ? (t.push({ kind: "bullet", text: a[1] }), (n = 0))
                : (a = /^\s*(\d+)[.)]\s+(.*)$/.exec(o))
                  ? (n++, t.push({ kind: "number", text: a[2], n: n }))
                  : t.push({ kind: "p", text: o.trim() });
      }),
    t
  );
}
function _weStyleId(e) {
  const t = we.data.styles || {};
  for (let n = 0; n < e.length; n++) {
    if (t[e[n]]) return e[n];
    const o = Object.keys(t).find(function (o) {
      return String((t[o] || {}).name || "").toLowerCase() === e[n].toLowerCase().replace(/(\D)(\d)$/, "$1 $2");
    });
    if (o) return o;
  }
  return we.data.default;
}
function _weAiParas(e) {
  const t = "new" + we.nums++;
  return _weAiBlocks(e).map(function (e) {
    const n = document.createElement("p");
    return (
      (n.className = "we-p"),
      (n.dataset.style =
        "h1" === e.kind
          ? _weStyleId(["Title", "Heading1"])
          : "h2" === e.kind
            ? _weStyleId(["Heading1"])
            : "h3" === e.kind
              ? _weStyleId(["Heading2"])
              : we.data.default),
      ("bullet" !== e.kind && "number" !== e.kind) || ((n.dataset.list = e.kind), (n.dataset.level = "0"), (n.dataset.num = "number" === e.kind ? t : "")),
      ("function" == typeof _we71Para && _we71Para(n, e.text)) || (n.textContent = e.text),
      e.text || (n.innerHTML = "<br>"),
      n
    );
  });
}
function weAiInsert(e) {
  if (!we || !we.ai || !we.ai.text) return;
  const t = we.aiSrc || { paras: [] };
  (_weSnap("paste"), "function" == typeof _we71Ready && _we71Ready());
  const n = _weAiBlocks(we.ai.text);
  let o = null;
  if (e && t.text && t.range && 1 === n.length && "p" === n[0].kind && 1 === t.paras.length && !/\[\[[cn]:\d/.test(n[0].text)) {
    const e = window.getSelection();
    (e.removeAllRanges(), e.addRange(t.range), document.execCommand("insertText", !1, n[0].text));
  } else {
    const n = _weAiParas(we.ai.text);
    if (e && t.paras.length)
      ((o = t.paras[0]),
        n.forEach(function (e) {
          o.parentNode.insertBefore(e, o);
        }),
        t.paras.forEach(function (e) {
          e.isConnected && e.remove();
        }));
    else {
      let e = t.paras.length ? t.paras[t.paras.length - 1] : _weDoc().lastElementChild;
      (e && e.closest(".we-cell") && (e = e.closest(".we-tbl")), "function" == typeof _we71Anchor && (e = _we71Anchor(e)));
      const o = e && e.classList.contains("we-p") && !_weHasWords(e);
      (n.forEach(function (t) {
        (e.parentNode.insertBefore(t, o ? e : e.nextSibling), o || (e = t));
      }),
        o && e.remove());
    }
    n.length && _weCaretAt(n[n.length - 1], !1);
  }
  ("function" == typeof _we71Done && _we71Done(),
    _weNormalize(),
    _weRenumber(),
    _weChanged(),
    _wePagSoon(),
    (we.aiSrc = null),
    _weAiShow("start"),
    _weAiSource(),
    showToast(
      ("function" == typeof _we71Toast && _we71Toast(e)) ||
        (e ? "Replaced with Ramz’s words — Undo puts yours back." : "Ramz’s words are in — Undo takes them out."),
    ));
}
function weAiCopy() {
  if (!we || !we.ai) return;
  const e = ("function" == typeof _we71Plain ? _we71Plain() : we.ai.text).replace(/^#+\s+/gm, "");
  navigator.clipboard &&
    navigator.clipboard.writeText &&
    navigator.clipboard
      .writeText(e)
      .then(function () {
        showToast("Copied.");
      })
      .catch(function () {
        showToast("Couldn’t copy here.");
      });
}
function weAiAgain() {
  we && we.ai && weAiRun(we.ai.action, we.ai.extra);
}
function weAiBack() {
  (_weAiShow("start"), _weAiSource());
}
function _weAiKey(e) {
  "Enter" !== e.key || e.shiftKey || (e.preventDefault(), weAiRun("write"));
}

document.addEventListener(
  "keydown",
  function (e) {
    if (!we || document.getElementById("wordEd").hidden) return;
    const t = e.ctrlKey || e.metaKey,
      n = (e.key || "").toLowerCase();
    if (t && "f" === n) (e.preventDefault(), weFindOpen(!1));
    else if (t && "h" === n) (e.preventDefault(), weFindOpen(!0));
    else if (t && e.shiftKey && (">" === n || "." === n)) (e.preventDefault(), _weKeep(), weGrow(1));
    else if (t && e.shiftKey && ("<" === n || "," === n)) (e.preventDefault(), _weKeep(), weGrow(-1));
    else if ("Escape" === e.key && document.getElementById("wordEd").classList.contains("we-focus")) (e.preventDefault(), weFocusExit());
    else if ("Tab" === e.key && !t) {
      const t = _weCellHere();
      t && _weDoc().contains(t) && (e.preventDefault(), e.stopPropagation(), _weCellMove(t, e.shiftKey));
    }
  },
  !0,
);
let _weBound314 = !1;

const WE_PX = 4 / 3,
  WE_TOC_NAMES = { toc: "Table of contents", tables: "List of tables", figures: "List of figures" };
function _weGroup315(e) {
  const t = [];
  for (let n = 0; n < e.length; n++) {
    const o = e[n];
    if ("p" === o.t && o.locked && o.toc) {
      const a = { t: "toc", ids: [], toc: o.toc, lab: o.lab || "", lines: [] };
      for (; n < e.length && "p" === e[n].t && e[n].locked && e[n].toc === o.toc;)
        (a.ids.push(e[n].id), a.lines.push({ s: e[n].style, x: e[n].tx || e[n].text || "" }), n++);
      (n--, t.push(a));
    } else t.push(o);
  }
  return t;
}
function _weTocKey(e) {
  return String(e || "")
    .toLowerCase()
    .replace(/[​ \t]/g, " ")
    .replace(/^\s*(?:(?:chapter|section|part)\s+)?(?:\d+(?:\.\d+)*\.?|[ivxlcdm]+[.)])\s+/i, "")
    .replace(/[\s.:;,…]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
function _weTocLine(e, t) {
  const n = String(e.x || ""),
    o = n.lastIndexOf("\t"),
    a = ' data-style="' + _weEsc(e.s || we.data.default) + '"' + (e.al ? ' data-align="' + _weEsc(e.al) + '"' : "");
  if (-1 === o || !t)
    return (
      '<div class="we-tl' + (t && /TOCHeading/i.test(e.s || "") ? " we-tl-title" : "") + '"' + a + ">" + (_weEsc(n.replace(/\t/g, " ")) || "<br>") + "</div>"
    );
  const i = n.slice(0, o).replace(/\t/g, " "),
    s = n.slice(o + 1).trim();
  return (
    '<div class="we-tl we-te"' +
    a +
    ' data-t="' +
    _weEsc(_weTocKey(i)) +
    '"><span class="we-tt">' +
    _weEsc(i) +
    '</span><span class="we-tdots" aria-hidden="true"></span><span class="we-tpg">' +
    _weEsc(s) +
    "</span></div>"
  );
}
function _weTocHtml(e) {
  const t = e.toc || "",
    n = e.ids ? ' data-ids="' + _weEsc(e.ids.join(" ")) + '"' : e.id ? ' data-id="' + _weEsc(e.id) + '"' : "",
    o = WE_TOC_NAMES[t] || (e.bib ? "Bibliography" : "Kept as it is");
  let a =
    '<div class="we-locked ' +
    (t ? "we-toc" : "we-ctl") +
    '" contenteditable="false"' +
    n +
    (t ? ' data-toc="' + t + '"' : "") +
    (e.lab ? ' data-lab="' + _weEsc(e.lab) + '"' : "") +
    (e.isNew ? ' data-new-toc="' + t + '"' : "") +
    (null != e.title ? ' data-title="' + _weEsc(e.title) + '"' : "") +
    ' data-why="' +
    (e.ids ? "field" : "control") +
    '" tabindex="0" role="group" aria-label="' +
    _weEsc(o) +
    '">';
  return (
    (e.lines && e.lines.length ? e.lines : [{ s: "", x: e.text || "" }]).forEach(function (e) {
      a += _weTocLine(e, t);
    }),
    a + "</div>"
  );
}
function _weSeqNumber() {
  const e = {};
  _weDoc()
    .querySelectorAll(".we-seq")
    .forEach(function (t) {
      const n = String(t.dataset.seq || "").toLowerCase();
      e[n] = (e[n] || 0) + 1;
      const o = String(e[n]);
      t.textContent !== o && (t.textContent = o);
    });
}
function _weItems315(e, t) {
  if (e.dataset.newToc) {
    const n = e.dataset.newToc;
    return void t.push({ toc: n, lab: e.dataset.lab || "", title: e.dataset.title || "", entries: _weTocEntries(n, e.dataset.lab, e) });
  }
  e.dataset.ids
    ? e.dataset.ids.split(" ").forEach(function (e) {
        e && t.push({ id: e });
      })
    : e.dataset.id && t.push({ id: e.dataset.id });
}
function _weTextOf(e) {
  let t = "";
  const n = function (e) {
    for (let o = e.firstChild; o; o = o.nextSibling)
      if (3 === o.nodeType) t += o.nodeValue;
      else if (1 === o.nodeType) {
        if (o.classList.contains("we-gap")) continue;
        if (o.classList.contains("we-atom")) {
          o.classList.contains("we-seq") && (t += o.textContent);
          continue;
        }
        "BR" === o.tagName ? (t += " ") : n(o);
      }
  };
  return (n(e), t.replace(/[​]/g, "").replace(/\s+/g, " ").trim());
}
function _weOutline(e) {
  const t = (we.data.styles || {})[e.dataset.style];
  if (t && null != t.ol) return t.ol;
  const n = /^Heading([1-9])$/i.exec(e.dataset.style || "");
  return n ? Number(n[1]) - 1 : null;
}
function _weIsCaption(e, t) {
  const n = String(e.dataset.style || ""),
    o = (we.data.styles || {})[n] || {};
  if ("Caption" !== n && !/^caption$/i.test(o.name || "")) return !1;
  const a = _weTextOf(e).toLowerCase();
  return !t || 0 === a.indexOf(String(t).toLowerCase());
}
function _wePageOfEl(e) {
  if (!document.getElementById("wePaper").classList.contains("paged")) return "";
  const t = _wePage().h * WE_PX * _weK() + 18,
    n = (e.getBoundingClientRect().top - _weDoc().getBoundingClientRect().top) / _weZ();
  return String(Math.max(1, Math.floor((n + 2) / t) + 1));
}
function _weTocEntries(e, t, n) {
  const o = [],
    a = {};
  n &&
    n.querySelectorAll(".we-te").forEach(function (e) {
      const t = e.querySelector(".we-tpg");
      t && (a[e.dataset.t] = t.textContent);
    });
  const i = function (e, t) {
    return _wePageOfEl(e) || a[_weTocKey(t)] || "";
  };
  return (
    "toc" === e
      ? _weDoc()
          .querySelectorAll(":scope > .we-p")
          .forEach(function (e) {
            const t = _weOutline(e);
            if (null == t || t > 2) return;
            const n = _weTextOf(e);
            n && o.push([t + 1, (e.dataset.list && e.dataset.n && "bullet" !== e.dataset.list ? e.dataset.n + " " : "") + n, i(e, n)]);
          })
      : ((t = t || ("tables" === e ? "Table" : "Figure")),
        _weDoc()
          .querySelectorAll(":scope > .we-p")
          .forEach(function (e) {
            if (_weIsCaption(e, t)) {
              const t = _weTextOf(e);
              t && o.push([1, t, i(e, t)]);
            }
          })),
    o
  );
}
function _weTocNewHtml(e, t, n, o) {
  const a = [];
  return (
    "toc" === e && n && a.push({ s: "TOCHeading", x: n }),
    o.forEach(function (t) {
      a.push({ s: "toc" === e ? "TOC" + t[0] : "TableofFigures", x: t[1] + "\t" + t[2] });
    }),
    o.length ||
      a.push({
        s: "toc" === e ? "TOC1" : "TableofFigures",
        x:
          "toc" === e
            ? "No headings yet. Give your headings the Heading 1, 2 or 3 style, then Update Table."
            : "No " + ("tables" === e ? "table" : "figure") + " captions yet. Insert Caption adds one.",
      }),
    _weTocHtml({ toc: e, lab: t, title: "toc" === e ? n : null, lines: a, isNew: !0 })
  );
}
function _weTocStyles() {
  const e = we.data.styles || (we.data.styles = {}),
    t = e[we.data.default] || {};
  (["TOC1", "TOC2", "TOC3", "TableofFigures"].forEach(function (n, o) {
    e[n] ||
      (e[n] = Object.assign({}, t, {
        name: "TableofFigures" === n ? "table of figures" : "toc " + (o + 1),
        b: !1,
        i: !1,
        before: 0,
        after: "TableofFigures" === n ? 0 : 5,
        left: "TableofFigures" === n ? 0 : 11 * o,
        first: 0,
        list: null,
        missing: !0,
      }));
  }),
    e.TOCHeading || (e.TOCHeading = Object.assign({}, e.Heading1 || t, { name: "TOC Heading", missing: !0 })),
    _weStylesCss());
}
function _weTopBlock() {
  const e = window.getSelection(),
    t = _weDoc();
  let n = e.rangeCount && t.contains(e.anchorNode) ? e.anchorNode : _weKeptSel && t.contains(_weKeptSel.startContainer) ? _weKeptSel.startContainer : null;
  for (; n && n.parentNode && n.parentNode !== t;) n = n.parentNode;
  return n && n.parentNode === t && 1 === n.nodeType ? n : null;
}
function _weEnsureAfter(e) {
  if (e.nextElementSibling) return;
  const t = document.createElement("p");
  ((t.className = "we-p"), (t.dataset.style = we.data.default), (t.innerHTML = "<br>"), e.parentNode.appendChild(t));
}
function _wePlace(e) {
  const t = _weDoc(),
    n = document.createElement("div");
  n.innerHTML = e;
  const o = Array.prototype.slice.call(n.children);
  let a = _weTopBlock();
  a || (a = t.lastElementChild);
  const i = a && a.classList.contains("we-p") && !a.dataset.id && !_weHasWords(a);
  return (
    o.forEach(function (e) {
      (a ? t.insertBefore(e, i ? a : a.nextSibling) : t.appendChild(e), i || (a = e));
    }),
    i && a && !a.dataset.id && a.remove(),
    _weEnsureAfter(o[o.length - 1]),
    o
  );
}
function weTocInsert(e) {
  if (!we) return;
  (_weMenusClose(), _weBack(), (e = e || "toc"), _weTocStyles(), _weSnap("table"));
  const t = "tables" === e ? "Table" : "figures" === e ? "Figure" : "";
  let n = "";
  ("toc" !== e &&
    (n +=
      '<p class="we-p" data-style="' +
      ((we.data.styles || {}).TOCHeading ? "TOCHeading" : "Heading1") +
      '">' +
      ("tables" === e ? "List of Tables" : "List of Figures") +
      "</p>"),
    (n += _weTocNewHtml(e, t, "toc" === e ? "Contents" : null, _weTocEntries(e, t))),
    _wePlace(n),
    _weChanged(),
    _wePagSoon(),
    showToast(WE_TOC_NAMES[e] + " added. It lists the " + ("toc" === e ? "headings" : "captions") + " with their pages."));
}
function _weTocRefresh(e) {
  if (!e || !e.isConnected || !e.dataset.toc) return e;
  const t = e.dataset.toc,
    n = e.dataset.lab || "";
  let o = e.dataset.title;
  if (null == o) {
    const n = e.querySelector(".we-tl-title, .we-tl:not(.we-te)");
    o = "toc" === t ? (n ? n.textContent.trim() : "Contents") : null;
  }
  const a = document.createElement("div");
  a.innerHTML = _weTocNewHtml(t, n, o, _weTocEntries(t, n, e));
  const i = a.firstChild;
  return (e.parentNode.replaceChild(i, e), i);
}
function weTocUpdate(e) {
  if (!we) return;
  _weMenusClose();
  const t = Array.prototype.slice.call(_weDoc().querySelectorAll(":scope > .we-toc")),
    n = "here" === e && we.tocAt && we.tocAt.isConnected ? [we.tocAt] : t;
  n.length
    ? (_weTocStyles(),
      _weSnap("table"),
      n.forEach(_weTocRefresh),
      _weTocBarHide(),
      _weChanged(),
      _wePagSoon(),
      showToast(n.length > 1 ? "Tables updated." : "Table updated."))
    : showToast("There’s no table of contents yet. Choose Table of Contents to add one.");
}
function weTocRemove() {
  if (!we || !we.tocAt || !we.tocAt.isConnected) return;
  _weSnap("table");
  const e = we.tocAt,
    t = e.nextElementSibling;
  if ((e.remove(), _weTocBarHide(), !_weDoc().firstElementChild)) {
    const e = document.createElement("p");
    ((e.className = "we-p"), (e.dataset.style = we.data.default), (e.innerHTML = "<br>"), _weDoc().appendChild(e));
  }
  (_weChanged(), _wePagSoon(), t && t.classList.contains("we-p") && _weCaretAt(t, !0));
}
function _weTocBarShow(e) {
  const t = document.getElementById("weTocBar");
  if (!t || !e) return;
  ((we.tocAt = e),
    _weDoc()
      .querySelectorAll(".we-toc.on")
      .forEach(function (e) {
        e.classList.remove("on");
      }),
    e.classList.add("on"),
    (document.getElementById("weTocBarName").textContent = WE_TOC_NAMES[e.dataset.toc] || "Table of contents"),
    (t.hidden = !1));
  const n = document.getElementById("wordEd").getBoundingClientRect(),
    o = e.getBoundingClientRect(),
    a = _weZ();
  t.style.left = Math.max(8, Math.min((o.left - n.left) / a, n.width / a - t.offsetWidth - 8)) + "px";
  const i = (o.top - n.top) / a - t.offsetHeight - 8;
  t.style.top = (i >= 60 ? i : (o.top - n.top) / a + 8) + "px";
}
function _weTocBarHide() {
  const e = document.getElementById("weTocBar");
  (e && (e.hidden = !0),
    we && (we.tocAt = null),
    _weDoc()
      .querySelectorAll(".we-toc.on")
      .forEach(function (e) {
        e.classList.remove("on");
      }));
}
function weCaptionOpen() {
  if (!we) return;
  (_weKeep(), _weMenusClose());
  const e = _weTopBlock();
  (_weCapLab(e && e.classList.contains("we-tbl") ? "Table" : e && e.querySelector && e.querySelector(".we-img, .we-pic") ? "Figure" : we.capLab || "Table"),
    (document.getElementById("weCapText").value = ""),
    (document.getElementById("weCapBackdrop").style.display = "flex"),
    setTimeout(function () {
      document.getElementById("weCapText").focus();
    }, 40));
}
function _weCapLab(e) {
  ((we.capLab = e),
    document.querySelectorAll("#weCapLabs [data-lab]").forEach(function (t) {
      t.setAttribute("aria-checked", String(t.dataset.lab === e));
    }),
    _weCapPreview());
}
function _weCapPreview() {
  const e = we.capLab || "Table",
    t = _weTopBlock();
  let n = 1;
  _weDoc()
    .querySelectorAll(".we-seq")
    .forEach(function (o) {
      String(o.dataset.seq || "").toLowerCase() === e.toLowerCase() &&
        (!t || t.compareDocumentPosition(o) & Node.DOCUMENT_POSITION_PRECEDING || t.contains(o)) &&
        n++;
    });
  const o = document.getElementById("weCapText").value.trim();
  document.getElementById("weCapSee").textContent = (we.capLab || "Table") + " " + n + (o ? ": " + o : "");
}
function weCaptionClose() {
  ((document.getElementById("weCapBackdrop").style.display = "none"), _weBack());
}
function weCaptionOk() {
  if (!we) return;
  const e = we.capLab || "Table",
    t = document.getElementById("weCapText").value.trim();
  ((document.getElementById("weCapBackdrop").style.display = "none"),
    _weBack(),
    _weSnap("table"),
    (we.data.styles || {}).Caption ||
      ((we.data.styles = we.data.styles || {}),
      (we.data.styles.Caption = Object.assign({}, (we.data.styles || {})[we.data.default] || {}, {
        name: "caption",
        sz: 9,
        i: !0,
        b: !1,
        c: "0E2841",
        after: 10,
        missing: !0,
      })),
      _weStylesCss()));
  const n = document.createElement("p");
  ((n.className = "we-p"),
    (n.dataset.style = "Caption"),
    (n.innerHTML =
      _weEsc(e) + ' <span class="we-atom we-seq" contenteditable="false" data-seq="' + _weEsc(e) + '">1</span>' + (t ? ": " + _weEsc(t) : ":&nbsp;")));
  const o = _weTopBlock() || _weDoc().lastElementChild;
  (o && o.classList.contains("we-tbl") && "Table" === e ? o.parentNode.insertBefore(n, o) : o.parentNode.insertBefore(n, o.nextSibling),
    _weEnsureAfter(n),
    _weRenumber(),
    _weCaretAt(n, !1),
    _weChanged(),
    _wePagSoon());
}
function _weZ() {
  const e = _weDoc(),
    t = e.offsetHeight;
  return (t && e.getBoundingClientRect().height / t) || 1;
}
function _weUngap() {
  const e = _weDoc();
  (e.querySelectorAll(".we-gap").forEach(function (e) {
    e.remove();
  }),
    e.querySelectorAll("[data-push]").forEach(function (e) {
      ((e.style.marginTop = e.getAttribute("data-mt0") || ""), e.removeAttribute("data-push"), e.removeAttribute("data-mt0"));
    }));
}
function _weLinesOf(e, t) {
  const n = e.getBoundingClientRect(),
    o = getComputedStyle(e),
    a = (parseFloat(o.paddingTop) || 0) + (parseFloat(o.borderTopWidth) || 0),
    i = n.top / t + a,
    s = document.createRange();
  s.selectNodeContents(e);
  const r = Array.prototype.filter
      .call(s.getClientRects(), function (e) {
        return e.height > 0.5 && e.bottom > n.top - 1 && e.top < n.bottom + 1;
      })
      .map(function (e) {
        return { t: e.top / t - i, b: e.bottom / t - i };
      })
      .sort(function (e, t) {
        return e.t - t.t || e.b - t.b;
      }),
    l = [];
  return (
    r.forEach(function (e) {
      const t = l[l.length - 1];
      t && e.t < t.b - 0.5 * Math.min(t.b - t.t, e.b - e.t) ? ((t.t = Math.min(t.t, e.t)), (t.b = Math.max(t.b, e.b))) : l.push({ t: e.t, b: e.b });
    }),
    { lines: l, pad: a }
  );
}
function _weBlockKind(e) {
  return e.classList.contains("we-tbl")
    ? "tbl"
    : e.classList.contains("we-toc") || e.classList.contains("we-ctl")
      ? "lines"
      : e.classList.contains("we-p")
        ? "p"
        : "";
}
function _weFirstPart(e, t, n) {
  const o = _weBlockKind(e),
    a = e.getBoundingClientRect().height / n;
  if ("p" === o && !e.dataset.kl) {
    const t = _weLinesOf(e, n).lines;
    if (t.length >= 4) return Math.min(a, (t[1].b + t[2].t) / 2);
  }
  if ("tbl" === o) {
    const t = e.querySelector("tr");
    if (t) return Math.min(a, (t.getBoundingClientRect().bottom - e.getBoundingClientRect().top) / n);
  }
  if ("lines" === o) {
    const t = e.querySelectorAll(":scope > .we-tl")[1];
    if (t) return Math.min(a, (t.getBoundingClientRect().bottom - e.getBoundingClientRect().top) / n);
  }
  return Math.min(a, t);
}
function _weBreaksOf(e, t) {
  if (!e.classList.contains("we-p")) return [];
  const n = e.querySelectorAll(".we-pbreak");
  if (!n.length) return [];
  const o = e.getBoundingClientRect().top,
    a = document.createRange(),
    i = function () {
      return /\S/.test(a.toString().replace(/​/g, "")) || !!a.cloneContents().querySelector("img, .we-atom:not(.we-pbreak)");
    };
  return Array.prototype.map.call(n, function (n) {
    (a.setStart(e, 0), a.setEndBefore(n));
    const s = i();
    (a.setStartAfter(n), a.setEnd(e, e.childNodes.length));
    return i() ? (s ? (n.getBoundingClientRect().top - o) / t : "before") : "after";
  });
}
function _wePaginate() {
  const e = document.getElementById("wePaper"),
    t = _weDoc(),
    n = document.getElementById("weSheets");
  if (!we || !e || !n) return;
  if (we.composing || we.pinching) return void (we.pagLater = !0);
  if (((we.pagLater = !1), _weUngap(), !e.classList.contains("paged")))
    return ((n.innerHTML = ""), (we.pages = 1), (we.pageSect = null), (t.style.minHeight = ""), _wePageNo(1, 1), void _weRulerDraw());
  const o = _wePage(),
    a = _weK(),
    i = _weZ(),
    s = o.h * WE_PX * a,
    r = o.mt * WE_PX * a,
    l = o.mb * WE_PX * a,
    c = s + 18,
    u = s - r - l,
    d = function (e) {
      return e * c + r;
    },
    w = function (e) {
      return e * c + s - l;
    },
    p = t.getBoundingClientRect().top,
    h = Array.prototype.map.call(t.children, function (e) {
      const t = e.getBoundingClientRect();
      return { el: e, top: (t.top - p) / i, h: t.height / i };
    }),
    f = [],
    m = [];
  let g = 0,
    b = r,
    y = !1,
    _ = 0;
  for (let e = 0; e < h.length; e++) {
    const t = h[e],
      n = t.el,
      o = _weBlockKind(n);
    let a = t.top + g,
      s = t.h,
      r = !1,
      l = Math.max(0, Math.floor(a / c));
    const p = _weBreaksOf(n, i),
      v = y || !!n.dataset.pb || !!n.dataset.pbb || -1 !== p.indexOf("before");
    y = !1;
    const S = function (e) {
      (f.push({ k: "push", el: n, v: Math.max(0, a - b) + e - a }), (g += e - a), (a = e), (l = Math.max(0, Math.floor(a / c))), (r = !0));
    };
    let k = a;
    if (
      ((v && e > 0 && a > d(l) + 1) || a > w(l) ? (k = d(l + 1)) : a < d(l) - 0.5 && (k = d(l)),
      k === a && n.dataset.kn && e + 1 < h.length && a > d(l) + 1 && -1 === p.indexOf("after") && (!n.dataset.sect || "continuous" === n.dataset.st))
    ) {
      let t = e,
        n = s,
        o = !1;
      for (; t + 1 < h.length && h[t].el.dataset.kn && t < e + 6;) {
        const e = h[t],
          a = h[t + 1];
        if (a.el.dataset.pb || a.el.dataset.pbb || (e.el.dataset.sect && "continuous" !== e.el.dataset.st)) {
          o = !0;
          break;
        }
        ((n += Math.max(0, a.top - (e.top + e.h)) + (a.el.dataset.kn ? a.h : _weFirstPart(a.el, u, i))), t++);
      }
      !o && t > e && n <= u && a + n > w(l) + 0.5 && (k = d(l + 1));
    }
    (k > a + 0.5 && S(k), null == m[l] && (m[l] = _));
    const E = p.filter(function (e) {
      return "number" == typeof e;
    });
    if ("p" === o && (a + s > w(l) + 0.5 || E.length)) {
      const e = _weLinesOf(n, i),
        o = e.lines;
      if (o.length) {
        E.forEach(function (t) {
          for (let n = 1; n < o.length; n++)
            if (o[n].t >= t - e.pad - 1) {
              o[n].brk = !0;
              break;
            }
        });
        const i = function (e) {
            return e + 1 < o.length ? (o[e].b + o[e + 1].t) / 2 : o[e].b;
          },
          c = [];
        let p = 0,
          h = 0;
        for (let t = 0; t < o.length; t++) {
          const f = t + 1 < o.length && o[t + 1].brk,
            g = a + e.pad + i(t) + p;
          if (g <= w(l) + 0.5 && !f) continue;
          let b;
          if (g > w(l) + 0.5) {
            b = t;
            if (0 === h && !c.length && !r && a > d(l) + 1 && (n.dataset.kl ? s <= u : b < 2)) {
              (S(d(l + 1)), null == m[l] && (m[l] = _), (t = -1));
              continue;
            }
            if (b <= h) continue;
            o.length - b < 2 && b - h > 2 && b--;
          } else b = t + 1;
          const y = d(l + 1) - a - e.pad;
          (c.push({ y: i(b - 1) + p + 1, to: y }), (p = y - i(b - 1)), (h = b), l++, null == m[l] && (m[l] = _), (t = b - 1));
        }
        (c.length && f.push({ k: "floats", el: n, f: c }), (s = t.h + p), (g += p));
      }
    } else if ("tbl" === o && a + s > w(l) + 0.5) {
      const e = Array.prototype.filter.call(n.querySelectorAll("tr"), function (e) {
          return e.closest(".we-tbl") === n;
        }),
        o = n.getBoundingClientRect().top;
      let p = 0;
      for (let t = 0; t < e.length; t++) {
        const n = e[t].getBoundingClientRect(),
          s = (n.top - o) / i + p + a,
          h = (n.bottom - o) / i + p + a;
        if (h <= w(l) + 0.5) continue;
        if (0 === t && !r && a > d(l) + 1) {
          (S(d(l + 1)), null == m[l] && (m[l] = _), (t = -1));
          continue;
        }
        if (h - s > u || 0 === t) {
          l = Math.max(l + 1, Math.floor(h / c));
          continue;
        }
        const g = d(l + 1) - s;
        (f.push({ k: "row", tr: e[t], v: g, cols: Math.max(1, e[t].children.length) }), (p += g), l++, null == m[l] && (m[l] = _));
      }
      ((s = t.h + p), (g += p));
    } else if ("lines" === o && a + s > w(l) + 0.5) {
      const e = Array.prototype.slice.call(n.querySelectorAll(":scope > .we-tl")),
        o = n.getBoundingClientRect().top;
      let c = 0,
        p = a;
      for (let t = 0; t < e.length; t++) {
        const n = e[t].getBoundingClientRect(),
          h = (n.top - o) / i + c + a,
          g = (n.bottom - o) / i + c + a;
        if (g <= w(l) + 0.5) {
          p = g;
          continue;
        }
        if (t < 2 && !r && a > d(l) + 1 && s <= 4 * u) {
          (S(d(l + 1)), null == m[l] && (m[l] = _), (t = -1), (c = 0), (p = a));
          continue;
        }
        if (g - h > u) {
          p = g;
          continue;
        }
        const b = d(l + 1) - h;
        (f.push({ k: "push", el: e[t], v: Math.max(0, h - p) + b }), (c += b), l++, (p = g + b), null == m[l] && (m[l] = _));
      }
      ((s = t.h + c), (g += c));
    } else a + s > w(l) + 0.5 && s <= u && a > d(l) + 1 && !r && (S(d(l + 1)), null == m[l] && (m[l] = _));
    ((b = a + s), -1 !== p.indexOf("after") && (y = !0), n.dataset.sect && ("continuous" !== n.dataset.st && (y = !0), _++));
  }
  (f.forEach(function (e) {
    if ("push" === e.k)
      (e.el.setAttribute("data-mt0", e.el.style.marginTop || ""), e.el.setAttribute("data-push", ""), (e.el.style.marginTop = e.v.toFixed(1) + "px"));
    else if ("floats" === e.k) {
      const t = e.el.firstChild;
      let n = 0;
      e.f.forEach(function (o) {
        const a = document.createElement("span");
        ((a.className = "we-gap we-gapf"),
          (a.contentEditable = "false"),
          a.setAttribute("aria-hidden", "true"),
          (a.style.height = Math.max(0, o.to - n).toFixed(1) + "px"),
          (a.style.shapeOutside = "inset(" + Math.max(0, o.y - n).toFixed(1) + "px 0 0 0)"),
          e.el.insertBefore(a, t),
          (n = o.to));
      });
    } else if ("row" === e.k) {
      const t = document.createElement("tr");
      ((t.className = "we-gap we-gaprow"),
        t.setAttribute("aria-hidden", "true"),
        (t.innerHTML = '<td colspan="' + e.cols + '" style="height:' + e.v.toFixed(1) + 'px"></td>'),
        e.tr.parentNode.insertBefore(t, e.tr));
    }
  }),
    y && (b = Math.max(b, d(Math.floor(b / c) + 1) + 1)));
  const v = Math.max(1, Math.floor((b - 1) / c) + 1);
  for (let e = 0; e < v; e++) null == m[e] && (m[e] = e ? m[e - 1] : 0);
  ((t.style.minHeight = v * c - 18 + "px"), (we.pages = v), (we.pageSect = m), _weSheets(v, c, s, m), _weTocPages(c), _wePageNo(), _weRulerDraw());
}
function _weHfHtml(e, t, n, o, a) {
  if (!e || !e.lines || !e.lines.length) return "";
  const i = _wePage();
  let s = "";
  e.lines.forEach(function (e) {
    const i = _weStyleOf(e.s || ("h" === t ? "Header" : "Footer")),
      r = (e.x || [])
        .map(function (e) {
          return "string" == typeof e ? e : "PAGE" === e.f ? String(n) : "NUMPAGES" === e.f ? String(o) : "";
        })
        .join(""),
      l =
        "font-size:" +
        ((i.sz || 11) * WE_PX * a).toFixed(2) +
        "px;" +
        (i.f ? "font-family:" + _weFont(i.f) + ";" : "") +
        (i.b ? "font-weight:700;" : "") +
        (i.i ? "font-style:italic;" : ""),
      c = r.split("\t");
    c.length > 1
      ? (s +=
          '<div class="we-hfl we-hf3" style="' +
          l +
          '"><span>' +
          _weEsc(c[0]) +
          "</span><span>" +
          _weEsc(c[1]) +
          "</span><span>" +
          _weEsc(c.slice(2).join(" ")) +
          "</span></div>")
      : (s += '<div class="we-hfl" style="' + l + "text-align:" + ("justify" === e.al ? "left" : e.al || "left") + '">' + (_weEsc(r) || "&nbsp;") + "</div>");
  });
  const r = (("h" === t ? i.hd : i.fd) || 36) * WE_PX * a;
  return (
    '<div class="we-hf we-hf-' +
    t +
    '" style="' +
    ("h" === t ? "top" : "bottom") +
    ":" +
    r.toFixed(1) +
    "px;left:" +
    (i.ml * WE_PX * a).toFixed(1) +
    "px;right:" +
    (i.mr * WE_PX * a).toFixed(1) +
    'px">' +
    s +
    "</div>"
  );
}
function _weHfHasPage(e) {
  return !!(
    e &&
    e.lines &&
    e.lines.some(function (e) {
      return (e.x || []).some(function (e) {
        return e && "PAGE" === e.f;
      });
    })
  );
}
function _weSheets(e, t, n, o) {
  const a = document.getElementById("weSheets"),
    i = document.getElementById("wePaper"),
    s = _weK(),
    r = i.offsetWidth,
    l = (we.data && we.data.hf) || [];
  let c = "";
  for (let a = 0; a < e; a++) {
    const i = l[Math.min(o[a] || 0, Math.max(0, l.length - 1))] || {},
      u = 0 === a || (o[a - 1] || 0) !== (o[a] || 0),
      d = i.tp && u ? i.h1 : i.h,
      w = i.tp && u ? i.f1 : i.f,
      p = we.numbers && !(i.tp && u) && !_weHfHasPage(0 === we.numbers.indexOf("top") ? d : w) && !_weHfHasPage(d) && !_weHfHasPage(w);
    c +=
      '<div class="we-sheet" data-pg="' +
      (a + 1) +
      '" style="top:' +
      Math.round(a * t) +
      "px;height:" +
      Math.round(n) +
      "px;width:" +
      r +
      'px">' +
      _weHfHtml(d, "h", a + 1, e, s) +
      _weHfHtml(w, "f", a + 1, e, s) +
      (p
        ? '<span class="we-pgnum we-pg-' + we.numbers + '" style="font-size:' + Math.max(7, 10.5 * s).toFixed(1) + 'px">' + _wePageWords(a + 1, e) + "</span>"
        : "") +
      "</div>";
  }
  a.innerHTML = c;
}
function _wePageWords(e, t) {
  return "pageof" === we.numfmt ? "Page " + e + " of " + t : "page" === we.numfmt ? "Page " + e : String(e);
}

function _weHfSlots(e) {
  const t = { l: "", c: "", r: "" };
  if (!e || !e.lines || !e.lines.length) return t;
  const n = e.lines[0],
    o = (n.x || [])
      .map(function (e) {
        return "string" == typeof e ? e : "PAGE" === e.f ? "{page}" : "NUMPAGES" === e.f ? "{pages}" : "";
      })
      .join(""),
    a = o.split("\t");
  return (a.length > 1 ? ((t.l = a[0]), (t.c = a[1] || ""), (t.r = a.slice(2).join(" "))) : (t["center" === n.al ? "c" : "right" === n.al ? "r" : "l"] = o), t);
}
function _weHfPart(e, t) {
  const n = ["l", "c", "r"].filter(function (t) {
    return e[t];
  });
  let o,
    a = "left";
  if (n.length > 1) o = e.l + "\t" + e.c + "\t" + e.r;
  else {
    if (!n.length) return { lines: [], edit: !0 };
    ((o = e[n[0]]), (a = { l: "left", c: "center", r: "right" }[n[0]]));
  }
  const i = [];
  return (
    o.split(/(\{page\}|\{pages\})/).forEach(function (e) {
      e && ("{page}" === e ? i.push({ f: "PAGE" }) : "{pages}" === e ? i.push({ f: "NUMPAGES" }) : i.push(e));
    }),
    { lines: [{ s: t, al: a, x: i }], edit: !0 }
  );
}
function weHfOpen(e, t) {
  if (!we) return;
  (_weKeep(), _weMenusClose());
  const n = we.data.hf || (we.data.hf = [{ tp: !1, h: null, f: null }]);
  n.length || n.push({ tp: !1, h: null, f: null });
  let o = 0;
  const a =
    t ||
    (function () {
      const e = (document.getElementById("wePageNo").textContent.match(/\d+/) || ["1"])[0];
      return Number(e);
    })();
  (we.pageSect && a && (o = Math.min(n.length - 1, we.pageSect[a - 1] || 0)), (we.hfAt = o));
  const i = n[o] || {},
    s = _weHfSlots(i.h),
    r = _weHfSlots(i.f);
  we.hfOrig = { h: s, f: r };
  const l = !i.h || !1 !== i.h.edit,
    c = !i.f || !1 !== i.f.edit;
  (["l", "c", "r"].forEach(function (e) {
    const t = document.getElementById("weHf-h" + e),
      n = document.getElementById("weHf-f" + e);
    ((t.value = s[e]), (t.disabled = !l), (n.value = r[e]), (n.disabled = !c));
  }),
    (document.getElementById("weHfHNote").hidden = l),
    (document.getElementById("weHfFNote").hidden = c),
    (document.getElementById("weHfFirst").checked = !!i.tp),
    (document.getElementById("weHfSect").textContent =
      n.length > 1 ? "Section " + (o + 1) + " of " + n.length + ": this changes this section and those after it that follow it." : ""),
    (document.getElementById("weHfSect").hidden = n.length < 2),
    (document.getElementById("weHfBackdrop").style.display = "flex"),
    (we.hfLast = document.getElementById("h" === e ? "weHf-hl" : "weHf-fc")),
    setTimeout(function () {
      const t = ("h" === e ? l : c) ? we.hfLast : document.getElementById("weHfFirst");
      t && t.focus();
    }, 40));
}
function weHfClose() {
  ((document.getElementById("weHfBackdrop").style.display = "none"), _weBack());
}
function _weHfFocus(e) {
  we && (we.hfLast = e);
}
function weHfToken(e) {
  const t = we && we.hfLast && !we.hfLast.disabled ? we.hfLast : document.getElementById("weHf-fc");
  if (!t || t.disabled) return;
  const n = null == t.selectionStart ? t.value.length : t.selectionStart,
    o = null == t.selectionEnd ? n : t.selectionEnd;
  ((t.value = t.value.slice(0, n) + e + t.value.slice(o)), t.focus(), (t.selectionStart = t.selectionEnd = n + e.length));
}
function weHfOk() {
  if (!we) return;
  const e = we.data.hf,
    t = we.hfAt || 0,
    n = e[t] || (e[t] = {}),
    o = we.hfPlan || (we.hfPlan = {}),
    a = JSON.stringify(e);
  ["h", "f"].forEach(function (a) {
    if (n[a] && !1 === n[a].edit) return;
    let i = t;
    for (; i > 0 && e[i] && e[i][a] && e[i][a].lk;) i--;
    const s = (function (e) {
      const t = {};
      return (
        ["l", "c", "r"].forEach(function (n) {
          t[n] = document
            .getElementById("weHf-" + e + n)
            .value.replace(/[\t\r\n]+/g, " ")
            .trim();
        }),
        t
      );
    })(a);
    if (JSON.stringify(s) === JSON.stringify((we.hfOrig || {})[a])) return;
    const r = _weHfPart(s, "h" === a ? "Header" : "Footer");
    (((o[i] || (o[i] = {}))[a] = s), (e[i] = e[i] || {}), (e[i][a] = r));
    for (let t = i + 1; t < e.length && e[t] && e[t][a] && e[t][a].lk; t++) e[t][a] = Object.assign({}, r, { lk: !0 });
  });
  const i = document.getElementById("weHfFirst").checked;
  ((i !== !!n.tp || (o[t] && "tp" in o[t])) && (((o[t] || (o[t] = {})).tp = i), (n.tp = i)),
    (document.getElementById("weHfBackdrop").style.display = "none"),
    _weBack(),
    JSON.stringify(e) !== a && _weChanged(),
    _wePagSoon());
}
function _weHfDbl(e) {
  if (!we || !document.getElementById("wePaper").classList.contains("paged")) return;
  const t = _wePage(),
    n = _weK(),
    o = t.h * WE_PX * n + 18,
    a = (e.clientY - _weDoc().getBoundingClientRect().top) / _weZ(),
    i = Math.floor(a / o),
    s = a - i * o;
  s < t.mt * WE_PX * n * 0.92
    ? (e.preventDefault(), weHfOpen("h", i + 1))
    : s > (t.h - 0.92 * t.mb) * WE_PX * n && s < t.h * WE_PX * n && (e.preventDefault(), weHfOpen("f", i + 1));
}
function _weCm() {
  return !/^en-(US|LR)|^my\b/i.test(navigator.language || "");
}
function weRulerToggle() {
  if (!we) return;
  we.ruler = !we.ruler;
  try {
    localStorage.setItem("mc_we_ruler", we.ruler ? "1" : "0");
  } catch (e) {}
  _weRulerDraw();
}
function _weRulerDraw() {
  const e = document.getElementById("weRuler"),
    t = document.getElementById("wePaper");
  if (!e || !we) return;
  const n = we.ruler && t.classList.contains("paged") && document.getElementById("weScroll").clientWidth >= 640 && "read" !== we.view;
  if (((e.hidden = !n), !n)) return;
  const o = _wePage(),
    a = _weK(),
    i = t.offsetWidth,
    s = WE_PX * a;
  document.getElementById("weRulerIn").style.width = i + "px";
  const r = e.querySelector("canvas"),
    l = window.devicePixelRatio || 1,
    c = 22;
  ((r.width === Math.round(i * l) && r.height === Math.round(c * l)) || ((r.width = Math.round(i * l)), (r.height = Math.round(c * l))),
    (r.style.width = i + "px"),
    (r.style.height = "22px"));
  const u = r.getContext("2d");
  (u.setTransform(l, 0, 0, l, 0, 0), u.clearRect(0, 0, i, c));
  const d = o.ml * s,
    w = i - o.mr * s;
  ((u.fillStyle = "#C9CDD4"), u.fillRect(0, 3, i, 16), (u.fillStyle = "#FFFFFF"), u.fillRect(d, 3, w - d, 16));
  const p = _weCm(),
    h = p ? (72 / 2.54) * s : 72 * s,
    f = p ? 4 : 8;
  ((u.strokeStyle = "#3D4451"),
    (u.fillStyle = "#26292E"),
    (u.lineWidth = 1),
    (u.font = "600 " + Math.max(8, Math.min(11, 9.5 * Math.max(0.8, a))).toFixed(1) + "px Calibri, Carlito, Arial, sans-serif"),
    (u.textAlign = "center"),
    (u.textBaseline = "middle"));
  for (let e = -1; e <= 1; e += 2)
    for (let t = e > 0 ? 0 : 1; ; t++) {
      const n = d + (e * t * h) / f;
      if (n < 0 || n > i) break;
      const o = t % (f / 2) == 0;
      if (t % f === 0 && t) {
        u.fillText(String(t / f), n, 11.5);
        continue;
      }
      if (!t) continue;
      const a = o ? 6 : 3;
      (u.beginPath(), u.moveTo(Math.round(n) + 0.5, 11 - a / 2), u.lineTo(Math.round(n) + 0.5, 11 + a / 2), u.stroke());
    }
  const m = (function () {
      const e = window.getSelection();
      return e.rangeCount && _weDoc().contains(e.anchorNode) ? _weParaOf(e.anchorNode) : null;
    })(),
    g = m ? getComputedStyle(m) : null,
    b = (g && parseFloat(g.paddingLeft)) || 0,
    y = function (e, t) {
      const n = document.getElementById(e);
      n && ((n.style.left = t.toFixed(1) + "px"), (n.hidden = !m));
    };
  (y("weRulFirst", d + b + ((g && parseFloat(g.textIndent)) || 0)), y("weRulLeft", d + b), y("weRulBox", d + b), (we.rulP = m));
}
function _weRulDown(e, t) {
  if (!we || !we.rulP) return;
  e.preventDefault();
  const n = we.rulP,
    o = document.getElementById("weRuler"),
    a = (_wePage(), _weK()),
    i = WE_PX * a,
    s = _weSelParas().filter(function (e) {
      return !e.dataset.list;
    }),
    r = s.length ? s : [n],
    l = _weCm() ? 72 / 2.54 / 4 : 4.5,
    c = getComputedStyle(n),
    u = (parseFloat(c.paddingLeft) || 0) / i,
    d = (parseFloat(c.textIndent) || 0) / i,
    w = e.clientX,
    p = _weZ();
  _weSnap("format");
  const h = function (e) {
      const n = Math.round((e.clientX - w) / p / i / l) * l;
      (r.forEach(function (e) {
        let o = u,
          a = d;
        ("first" === t ? (a = d + n) : "left" === t ? ((o = u + n), (a = d - n)) : "box" === t && (o = u + n),
          (o = Math.max(0, Math.min(432, o))),
          (a = Math.max(-o, Math.min(432, a))),
          (e.dataset.ind = String(Math.round(100 * o) / 100)),
          (e.dataset.first = String(Math.round(100 * a) / 100)),
          (e.style.paddingLeft = _wePx(o)),
          (e.style.textIndent = _wePx(a)));
      }),
        _weRulerDraw());
    },
    f = function () {
      (document.removeEventListener("pointermove", h), document.removeEventListener("pointerup", f), _weChanged(), _wePagSoon());
    };
  (document.addEventListener("pointermove", h), document.addEventListener("pointerup", f));
  try {
    null != e.pointerId && o.setPointerCapture(e.pointerId);
  } catch (e) {}
}
function weMarks() {
  if (!we) return;
  document.getElementById("wordEd").classList.toggle("we-marks");
  _wePagSoon();
}
const WE_GALLERY = ["Normal", "NoSpacing", "Heading1", "Heading2", "Heading3", "Title", "Subtitle", "Quote", "Caption"];

function _weStyleName(e, t) {
  return String((t && t.name) || e)
    .replace(/^heading (\d)$/i, "Heading $1")
    .replace(/^caption$/, "Caption")
    .replace(/^toc /i, "TOC ")
    .replace(/^[a-z]/, function (e) {
      return e.toUpperCase();
    });
}

let _weBound315 = !1;
function _weBind315() {
  if (_weBound315) return;
  _weBound315 = !0;
  const e = _weDoc(),
    t = document.getElementById("weScroll");
  (e.addEventListener("compositionstart", function () {
    we && (we.composing = !0);
  }),
    e.addEventListener("compositionend", function () {
      we && ((we.composing = !1), setTimeout(_wxPost, 0), we.pagLater && _wePagSoon());
    }),
    e.addEventListener(
      "keydown",
      function (e) {
        we && ("Enter" !== e.key || (!e.ctrlKey && !e.metaKey) || e.shiftKey || e.altKey || (e.preventDefault(), e.stopPropagation(), wePageBreak()));
      },
      !0,
    ),
    e.addEventListener("dblclick", _weHfDbl),
    e.addEventListener("focusin", function (e) {
      const t = e.target.closest && e.target.closest(".we-toc");
      t && _weTocBarShow(t);
    }),
    document.addEventListener("selectionchange", function () {
      we &&
        !document.getElementById("wordEd").hidden &&
        (cancelAnimationFrame(we.rulRaf || 0),
        (we.rulRaf = requestAnimationFrame(function () {
          _weRulerDraw();
        })));
    }),
    t.addEventListener(
      "scroll",
      function () {
        if (!we || !we.tocAt) return;
        const e = we.tocAt.getBoundingClientRect(),
          n = t.getBoundingClientRect();
        !we.tocAt.isConnected || e.bottom < n.top || e.top > n.bottom ? _weTocBarHide() : _weTocBarShow(we.tocAt);
      },
      { passive: !0 },
    ),
    window.addEventListener("resize", function () {
      we && !document.getElementById("wordEd").hidden && _weRulerDraw();
    }));
  let n = null;
  (t.addEventListener(
    "touchstart",
    function (e) {
      if (!we || 2 !== e.touches.length || "read" === we.view) return;
      const o = e.touches[0],
        a = e.touches[1],
        i = t.getBoundingClientRect(),
        s = _weZ();
      ((n = {
        d: Math.hypot(o.clientX - a.clientX, o.clientY - a.clientY),
        z: we.zoom || 1,
        k: _weK(),
        mx: ((o.clientX + a.clientX) / 2 - i.left) / s,
        my: ((o.clientY + a.clientY) / 2 - i.top) / s,
        r: 1,
      }),
        (we.pinching = !0));
      const r = document.getElementById("wePaper");
      r.style.transformOrigin = t.scrollLeft + n.mx - r.offsetLeft + "px " + (t.scrollTop + n.my - r.offsetTop) + "px";
    },
    { passive: !0 },
  ),
    t.addEventListener(
      "touchmove",
      function (e) {
        if (!n || 2 !== e.touches.length) return;
        e.preventDefault();
        const t = e.touches[0],
          o = e.touches[1],
          a = Math.max(0.5, Math.min(3, (n.z * Math.hypot(t.clientX - o.clientX, t.clientY - o.clientY)) / n.d));
        ((n.r = a / n.z), (document.getElementById("wePaper").style.transform = "scale(" + n.r.toFixed(3) + ")"));
      },
      { passive: !1 },
    ));
  const o = function () {
    if (!n) return;
    const e = n;
    n = null;
    const o = document.getElementById("wePaper");
    ((o.style.transform = ""), (o.style.transformOrigin = ""), (we.pinching = !1));
    const a = t.scrollTop,
      i = t.scrollLeft;
    weZoomSet(e.z * e.r);
    const s = _weK() / e.k;
    ((t.scrollTop = (a + e.my) * s - e.my), (t.scrollLeft = Math.max(0, (i + e.mx) * s - e.mx)));
  };
  (t.addEventListener("touchend", o), t.addEventListener("touchcancel", o));
}
function weTocRemoveFirst() {
  if (!we) return;
  _weMenusClose();
  const e =
    we.tocAt && we.tocAt.isConnected ? we.tocAt : _weDoc().querySelector(':scope > .we-toc[data-toc="toc"]') || _weDoc().querySelector(":scope > .we-toc");
  e ? ((we.tocAt = e), weTocRemove()) : showToast("There’s no table of contents to remove.");
}
function weNumFmt(e) {
  we &&
    ((we.numfmt = "n" === e ? null : e),
    we.numbers || (we.numbers = "bottom-center"),
    _weMenusClose(),
    _weLayoutState(),
    _weNumFmtState(),
    _weChanged(),
    _wePagSoon());
}
function _weNumFmtState() {
  document.querySelectorAll("#weNumMenu [data-f]").forEach(function (e) {
    e.setAttribute("aria-checked", String(e.dataset.f === ((we && we.numfmt) || "n")));
  });
}
function _wePlan315(e) {
  if (we.hfPlan) {
    const t = Object.keys(we.hfPlan).map(function (e) {
      return Object.assign({ i: Number(e) }, we.hfPlan[e]);
    });
    t.length && (e.hf = t);
  }
  (we.numfmt && (e.numfmt = we.numfmt),
    Array.prototype.some.call(_weDoc().querySelectorAll(".we-seq[data-a]"), function (e) {
      return e.textContent !== e.dataset.n0;
    }) && (e.fields = !0));
}

const WG_KINDS = {
  context: "Context",
  definition: "Definition",
  finding: "Finding",
  method: "Method",
  evidence: "Evidence",
  limitation: "Limitation",
  gap: "Gap",
  implication: "Implication",
};
function _wg() {
  return we
    ? (we.guide ||
        (we.guide = {
          topic: "",
          sub: "",
          style: "apa",
          recent: !0,
          subs: [],
          items: [],
          refs: {},
          used: {},
          refTitle: "References",
          view: "start",
          exclude: [],
        }),
      we.guide.used || (we.guide.used = {}),
      we.guide)
    : null;
}
function _wgShow(e) {
  const t = _wg();
  if (t) {
    if (
      ((t.view = e),
      ["start", "busy", "outline", "list"].forEach(function (t) {
        const n = document.getElementById("wg" + t[0].toUpperCase() + t.slice(1));
        n && (n.hidden = t !== e);
      }),
      "start" === e)
    ) {
      const e = document.getElementById("wgTopic");
      e && !e.value && (e.value = t.topic || _wgTitleGuess());
    }
    ("outline" === e && _wgPaintOutline(), "list" === e && _wgPaintList(), _wgPaintPoints(), _weStoreSoon());
  }
}
function _wgPaintPoints() {
  const e = document.getElementById("wgPts");
  if (e)
    try {
      const t = _schPoints().all;
      e.textContent = t + (1 === t ? " point" : " points");
    } catch (t) {
      e.textContent = "";
    }
}
function _wgTitleGuess() {
  const e = _weDoc();
  if (!e) return "";
  const t = Array.prototype.find.call(e.querySelectorAll(".we-p"), function (e) {
    return _weHasWords(e) && /title|heading/i.test(e.dataset.style || "");
  });
  return t ? t.innerText.trim().slice(0, 200) : "";
}
function _wgKey(e) {
  "Enter" !== e.key || e.shiftKey || (e.preventDefault(), weGuideStatements());
}
function _wgStyle(e) {
  const t = _wg();
  if (!t) return;
  ("other" !== e || (t.other && t.other.name) || (e = "apa"), (t.style = e));
  const n = document.getElementById("wgStyleOther");
  (n && ((n.hidden = !(t.other && t.other.name)), (n.textContent = t.other && t.other.name ? t.other.name : "")),
    document.querySelectorAll("#wgStyle [role=radio]").forEach(function (t) {
      t.setAttribute("aria-checked", String(t.dataset.v === e));
    }),
    _weStoreSoon());
}
function _wgAsked(e) {
  const t = _wg();
  return (
    "vancouver" === t.style && t.marks && (e.cite_marks = t.marks),
    "other" === t.style && t.other && (e.cite_other = t.other),
    t.kinds && t.kinds.length && (e.kinds = t.kinds),
    t.lang && (e.language = t.lang),
    e
  );
}
function weGuideOpen(e) {
  if (!we) return;
  weAiClose();
  wxReview(false);
  const t = _wg();
  ((document.getElementById("weGuide").hidden = !1),
    document.getElementById("wordEd").classList.add("we-ai-open"),
    (document.getElementById("wgBack").hidden = !0),
    _weKeep(),
    _wgStyle(t.style || "apa"));
  const n = document.getElementById("wgRecent");
  n && (n.checked = !1 !== t.recent);
  const o = document.getElementById("wgGate"),
    a = "function" == typeof _schResearchOk ? _schResearchOk() : "function" != typeof _schOk || _schOk();
  (o && (o.hidden = a),
    document.querySelectorAll("#wgStart .we-guide-go .btn").forEach(function (e) {
      e.disabled = !a;
    }),
    _wgShow(
      e && t.items.length
        ? "list"
        : "busy" === t.view
          ? "start"
          : t.items.length && "list" === t.view
            ? "list"
            : t.subs.length && "outline" === t.view
              ? "outline"
              : "start",
    ),
    setTimeout(_weFit, 0));
}
function weGuideClose(e) {
  const t = document.getElementById("weGuide");
  if (t && !t.hidden) {
    if (((t.hidden = !0), document.getElementById("wordEd").classList.remove("we-ai-open"), !e)) {
      const e = we && we.guide,
        t = document.getElementById("wgBack");
      t && (t.hidden = !(e && e.items.length));
    }
    setTimeout(_weFit, 0);
  }
}
function _wgTopic() {
  const e = _wg(),
    t = document.getElementById("wgTopic");
  return (t && t.value.trim() && (e.topic = t.value.trim().slice(0, 300)), (e.recent = !!(document.getElementById("wgRecent") || {}).checked), e.topic);
}
async function _wgCall(e, t, n) {
  const o = _wg();
  if (!o) return null;
  if (o.busy) return null;
  if ("function" == typeof _schResearchOk ? !_schResearchOk() : "function" == typeof _schOk && !_schOk())
    return (
      _schAsk("Manual research writing", "Free accounts get 2 research writings a month, and this month’s are used. Scholar gives you more research."),
      null
    );
  ((o.busy = !0), (document.getElementById("wgBusyText").textContent = n), _wgShow("busy"));
  let a = null,
    i = null;
  try {
    const n = await authFetch(e, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(t) }, 15e4);
    ((a = await n.json().catch(function () {
      return {};
    })),
      n.ok || (i = a.error || "That didn’t work — please try again."));
  } catch (e) {
    i = e && "Failed to fetch" === e.message ? "No connection — try again when you’re online." : (e && e.message) || "That didn’t work — please try again.";
  }
  if (((o.busy = !1), !we)) return null;
  if (i) return (_wgShow(o.items.length ? "list" : o.subs.length ? "outline" : "start"), showToast(i, 6e3), null);
  try {
    _refreshMe();
  } catch (e) {}
  return a;
}
async function weGuideOutline() {
  const e = _wgTopic();
  if (!e) return (showToast("Type what you’re writing about first."), void document.getElementById("wgTopic").focus());
  const t = await _wgCall("/api/guide/outline", _wgAsked({ topic: e, kind: "essay" }), "Ramz is planning the subtopics…");
  if (!t) return;
  ((_wg().subs = (t.subtopics || []).map(function (e) {
    return { title: e.title, why: e.why, added: !1 };
  })),
    _wgShow("outline"));
}
function _wgPaintOutline() {
  const e = _wg(),
    t = document.getElementById("wgSubs");
  ((document.getElementById("wgOutlineH").textContent = e.topic),
    (t.innerHTML = e.subs
      .map(function (e, t) {
        return (
          '<button type="button" class="we-guide-row' +
          (e.added ? " added" : "") +
          '" onclick="weGuidePickSub(' +
          _jn(t) +
          ')"><span class="we-guide-n">' +
          (t + 1) +
          '</span><span class="we-guide-txt"><b>' +
          _weEsc(e.title) +
          "</b><small>" +
          _weEsc(e.why || "") +
          "</small></span>" +
          (e.added ? '<span class="we-guide-done">In your page</span>' : "") +
          "</button>"
        );
      })
      .join("")));
}
function weGuidePickSub(e) {
  const t = _wg(),
    n = t.subs[e];
  n && (n.added || (_wgInsertHeading(n.title), (n.added = !0)), (t.sub = n.title), (t.items = []), (t.exclude = []), weGuideStatements(!0));
}
function weGuideAddHeadings() {
  const e = _wg();
  let t = 0;
  (e.subs.forEach(function (e) {
    e.added || (_wgInsertHeading(e.title), (e.added = !0), t++);
  }),
    _wgPaintOutline(),
    showToast(t ? t + " heading" + (1 === t ? "" : "s") + " added" : "Every heading is already in your page."));
}
async function weGuideStatements(e) {
  const t = _wg(),
    n = e ? t.topic : _wgTopic();
  if (!n && !t.sub) return (showToast("Type what you’re writing about first."), void document.getElementById("wgTopic").focus());
  e || ((t.sub = ""), (t.items = []), (t.exclude = []));
  t.pick = {};
  t.kindOn = "";
  const o = await _wgCall(
    "/api/guide/statements",
    _wgAsked({ topic: n, subtopic: t.sub || "", style: t.style, recent_years: t.recent ? 10 : 0, exclude: t.exclude.slice(-200), known: _wgKnown() }),
    "Finding papers and writing statements…",
  );
  if (!o) return;
  ((t.refTitle = o.references_title || "References"), (t.styleName = o.style_name || ""), (t.note = o.source_note || ""), _wg12Take(t, o), _wgShow("list"));
  const a = document.querySelector("#wgItems .we-guide-add");
  a && a.focus({ preventScroll: !0 });
}
async function weGuideMore() {
  const e = _wg(),
    t = await _wgCall(
      "/api/guide/statements",
      _wgAsked({ topic: e.topic, subtopic: e.sub || "", style: e.style, recent_years: e.recent ? 10 : 0, exclude: e.exclude.slice(-200), known: _wgKnown() }),
      "Finding more papers…",
    );
  if (!t) return;
  const n = e.items.length;
  ((e.note = t.source_note || e.note || ""), (e.kindOn = ""), _wg12Take(e, t), _wgShow("list"));
  const o = document.getElementById((e.items[n] || {}).id || "");
  o && o.scrollIntoView({ behavior: "smooth", block: "start" });
}
function _wg12Take(t, o) {
  const b = t.items.length;
  (o.statements || []).forEach(function (e) {
    ((e.added = !1),
      (e.unchecked = !1 === o.checked),
      (e.marks = o.cite_marks || null),
      (e.id = "s" + Date.now().toString(36) + "-" + e.id),
      (e.batch = b),
      t.items.push(e),
      e.ref && (e.ref.doi || e.ref.url) && t.exclude.push(e.ref.doi || e.ref.url));
  });
  const n = (o.statements || []).length,
    a = o.asked || 0;
  t.short = a && n < a ? { got: n, asked: a } : null;
}
function _wg12Shown(e) {
  return e.items
    .map(function (t, n) {
      return [t, n];
    })
    .filter(function (x) {
      return !e.kindOn || x[0].kind === e.kindOn;
    });
}
function _wg12Links(r) {
  if (!r) return "";
  let h = "";
  const p = _safeUrl(r.pdf || ""),
    u = _safeUrl(r.url || "");
  p && (h += '<a class="we-guide-paper" href="' + p + '" target="_blank" rel="noopener">PDF</a>');
  u && u !== p && (h += '<a class="we-guide-paper" href="' + u + '" target="_blank" rel="noopener">Paper</a>');
  return h;
}
function _wg12Paper(t) {
  const r = t.ref || {};
  return (
    '<div class="wg12-paper"><strong class="wg12-ptitle">' +
    _weEsc(r.title || t.cite) +
    '</strong><span class="wg12-pmeta"><span class="wg12-cite">' +
    _weEsc(t.cite) +
    "</span>" +
    _wg12Links(r) +
    "</span></div>"
  );
}
function _wg12Card(e, t, n, solo) {
  const ed = e.editing === t.id && !t.added,
    pk = !!(e.pick && e.pick[t.id]),
    cl = _wgClash(t),
    kinds =
      '<span class="we-guide-kind">' +
      (WG_KINDS[t.kind] || "Finding") +
      "</span>" +
      (t.edited ? '<span class="we-guide-kind wg12-tag">Edited</span>' : "") +
      (t.unchecked ? '<span class="we-guide-kind wg12-tag">Not double-checked</span>' : "");
  let h =
    '<div class="we-guide-item wg12-item' +
    (t.added ? " added" : "") +
    (pk ? " picked" : "") +
    '" id="' +
    t.id +
    '"><div class="wg12-top">' +
    (t.added || cl
      ? ""
      : '<button type="button" class="wg12-tick" role="checkbox" aria-checked="' +
        pk +
        '" aria-label="Choose" onclick="weGuidePick(' +
        _jn(n) +
        ')"></button>') +
    '<span class="wg12-kinds-of">' +
    kinds +
    "</span></div>";
  h += ed
    ? '<textarea class="wg12-edit" id="wg12Edit" rows="4" maxlength="600" aria-label="Statement">' +
      _weEsc(t.paraphrase || t.text) +
      '</textarea><div class="we-guide-row-acts wg12-editacts"><button type="button" class="btn btn-primary" onclick="weGuideEditSave(' +
      _jn(n) +
      ')">Save</button><button type="button" class="btn btn-secondary" onclick="weGuideEditCancel()">Cancel</button></div>'
    : '<p class="we-guide-stmt">' + _weEsc(t.paraphrase || t.text) + "</p>";
  const q = Array.isArray(t.quote) ? t.quote.filter(Boolean) : [];
  q.length &&
    (h +=
      '<div class="wg12-from"><span class="wg12-lab">From the paper</span>' +
      q
        .map(function (x) {
          return '<p class="wg12-q">“' + _weEsc(x) + "”</p>";
        })
        .join("") +
      "</div>");
  solo || (h += _wg12Paper(t));
  ed ||
    (h +=
      '<div class="we-guide-row-acts">' +
      (t.added
        ? '<span class="we-guide-done">In your page</span>' +
          (e.refs[_wgRefId(t)] && e.refs[_wgRefId(t)].added
            ? '<span class="we-guide-done">Reference in</span>'
            : '<button type="button" class="btn btn-secondary" onclick="weGuideRef(' + _jn(n) + ')">Add its reference</button>')
        : cl
          ? '<span class="we-guide-clash"><span>Its citation matches one in your page</span> <b>' + _weEsc(cl) + "</b></span>"
          : '<button type="button" class="btn btn-primary we-guide-add" onmousedown="event.preventDefault()" onclick="weGuideAdd(' +
            _jn(n) +
            ')">Add to my page</button><button type="button" class="btn btn-secondary wg12-editbtn" onclick="weGuideEdit(' +
            _jn(n) +
            ')">Edit</button>') +
      "</div>");
  return h + "</div>";
}
function _wg12Bar(e) {
  const c = {};
  e.items.forEach(function (t) {
    c[t.kind] = (c[t.kind] || 0) + 1;
  });
  const ks = Object.keys(WG_KINDS).filter(function (k) {
      return c[k];
    }),
    np = Object.keys(e.pick || {}).filter(function (k) {
      return e.pick[k];
    }).length;
  let h =
    '<div class="wg12-bar"><div class="wg12-seg" role="radiogroup" aria-label="Show"><button type="button" role="radio" aria-checked="' +
    ("p" !== e.show) +
    '" onclick="weGuideView(\'s\')">Statements</button><button type="button" role="radio" aria-checked="' +
    ("p" === e.show) +
    '" onclick="weGuideView(\'p\')">Papers</button></div>';
  ks.length > 1 &&
    (h +=
      '<div class="wg12-kinds" role="radiogroup" aria-label="Kind"><button type="button" role="radio" aria-checked="' +
      !e.kindOn +
      '" onclick="weGuideKind(\'\')"><span>All</span><span class="wg12-n">' +
      e.items.length +
      "</span></button>" +
      ks
        .map(function (k) {
          return (
            '<button type="button" role="radio" aria-checked="' +
            (e.kindOn === k) +
            '" onclick="weGuideKind(\'' +
            k +
            "')\"><span>" +
            WG_KINDS[k] +
            '</span><span class="wg12-n">' +
            c[k] +
            "</span></button>"
          );
        })
        .join("") +
      "</div>");
  h += "</div>";
  np &&
    (h +=
      '<div class="wg12-pickbar"><button type="button" class="btn btn-primary" onmousedown="event.preventDefault()" onclick="weGuideAddChosen()"><span>Add chosen</span><span class="wg12-n">' +
      np +
      '</span></button><button type="button" class="btn btn-secondary" onclick="weGuidePickClear()">Clear</button></div>');
  return (
    h + (e.short ? '<p class="wg12-short"><span>' + e.short.got + " of " + e.short.asked + "</span><span>The papers found support no more.</span></p>" : "")
  );
}
function _wgPaintList() {
  const e = _wg(),
    t = document.getElementById("wgItems");
  document.getElementById("wgListH").textContent = e.sub || e.topic;
  const n = e.items.filter(function (e) {
      return e.added;
    }).length,
    o = _wgRefsPending().length,
    a = e.items.some(function (e) {
      return e.marks;
    });
  document.getElementById("wgListSub").textContent =
    (e.sub ? "Under " + e.topic + ". " : "") +
    n +
    " of " +
    e.items.length +
    " in your page" +
    (e.styleName ? ", " + e.styleName : "") +
    ". " +
    (a ? "Each paper gets the next number the first time you add one of its statements. " : "") +
    (e.note ? e.note + " " : "") +
    "Each statement comes from its paper’s abstract: open the PDF to check it before you rely on it.";
  e.pick = e.pick || {};
  const sh = _wg12Shown(e);
  let body = "";
  if ("p" === e.show) {
    const g = [],
      at = {};
    sh.forEach(function (x) {
      const k = _wgRefId(x[0]);
      at[k] == null && ((at[k] = g.length), g.push({ t: x[0], l: [] }));
      g[at[k]].l.push(x);
    });
    body = g
      .map(function (p) {
        return (
          '<section class="wg12-pcard">' +
          _wg12Paper(p.t) +
          '<div class="wg12-pl">' +
          p.l
            .map(function (x) {
              return _wg12Card(e, x[0], x[1], !0);
            })
            .join("") +
          "</div></section>"
        );
      })
      .join("");
  } else
    body = sh
      .map(function (x) {
        return _wg12Card(e, x[0], x[1], !1);
      })
      .join("");
  t.innerHTML = _wg12Bar(e) + body;
  const pb = t.querySelector(".wg12-pickbar"),
    gp = document.getElementById("weGuide");
  pb && gp && (pb.style.backgroundColor = getComputedStyle(gp).backgroundColor);
  const i = document.getElementById("wgRefsAll");
  ((i.hidden = !o),
    (i.textContent = 1 === o ? "Add the reference" : "Add the " + o + " references"),
    (document.getElementById("wgToOutline").hidden = !e.subs.length));
  const ta = document.getElementById("wg12Edit");
  ta && (ta.focus({ preventScroll: !0 }), ta.setSelectionRange(ta.value.length, ta.value.length));
}
function weGuideView(v) {
  const e = _wg();
  e && ((e.show = "p" === v ? "p" : "s"), _wgPaintList(), _weStoreSoon());
}
function weGuideKind(k) {
  const e = _wg();
  e && ((e.kindOn = WG_KINDS[k] ? k : ""), _wgPaintList(), _weStoreSoon());
}
function weGuidePick(i) {
  const e = _wg(),
    t = e && e.items[i];
  if (!t || t.added) return;
  ((e.pick = e.pick || {}), (e.pick[t.id] = !e.pick[t.id]), _wgPaintList());
  const b = document.querySelector("#" + CSS.escape(t.id) + " .wg12-tick");
  b && b.focus({ preventScroll: !0 });
}
function weGuidePickClear() {
  const e = _wg();
  e && ((e.pick = {}), _wgPaintList());
}
function weGuideAddChosen() {
  const e = _wg();
  if (!e) return;
  const l = e.items
    .map(function (t, n) {
      return [t, n];
    })
    .filter(function (x) {
      return e.pick && e.pick[x[0].id] && !x[0].added && !_wgClash(x[0]);
    });
  if (!l.length) return;
  const st = window.showToast,
    was = e.items.filter(function (t) {
      return t.added;
    }).length;
  window.showToast = function () {};
  try {
    l.forEach(function (x) {
      try {
        weGuideAdd(x[1]);
      } catch (t) {}
    });
  } finally {
    window.showToast = st;
  }
  e.pick = {};
  const got =
    e.items.filter(function (t) {
      return t.added;
    }).length - was;
  innerWidth < 900 && weGuideOpen(!0);
  _wgPaintList();
  showToast(1 === got ? "Added, with its reference" : "Added to your page, with their citations and references.");
}
function weGuideEdit(i) {
  const e = _wg(),
    t = e && e.items[i];
  t && !t.added && ((e.editing = t.id), _wgPaintList());
}
function weGuideEditCancel() {
  const e = _wg();
  e && ((e.editing = ""), _wgPaintList());
}
function weGuideEditSave(i) {
  const e = _wg(),
    t = e && e.items[i],
    a = document.getElementById("wg12Edit");
  if (!t || !a) return;
  const v = a.value.replace(/\s+/g, " ").trim().slice(0, 600);
  if (!v) return void showToast("Type the statement first.");
  (v !== (t.paraphrase || t.text) && ((t.paraphrase = v), (t.edited = !0)), (e.editing = ""), _wgPaintList(), _weStoreSoon());
}
function _wgShortRef(e) {
  if (!e) return "";
  const t = String(e.title || "").split(/[:.]/)[0];
  return (t.length > 60 ? t.slice(0, 57) + "…" : t) + (e.year ? ", " + e.year : "");
}
function _wgSentence(e) {
  let t = String(e.paraphrase || e.text || "").trim();
  const n = /[.!?]$/.test(t) ? t.slice(-1) : ".";
  if (((t = t.replace(/[.!?]+$/, "")), e.marks)) {
    const o = _wgMark(_wgNum(e), e.marks);
    return "raised" === e.marks ? t + n + o : t + " " + o + n;
  }
  return t + " " + e.cite + n;
}
function _wgNumKey(e) {
  return String((e.ref && e.ref.akey) || e.cite || _wgRefId(e));
}
function _wgNum(e) {
  const t = _wg(),
    n = _wgNumKey(e);
  return (
    (t.nums = t.nums || {}),
    t.nums[n] ||
      (t.nums[n] =
        Object.keys(t.nums).reduce(function (e, n) {
          return Math.max(e, t.nums[n]);
        }, 0) + 1),
    t.nums[n]
  );
}
function _wgMark(e, t) {
  return "raised" === t
    ? String(e)
        .split("")
        .map(function (e) {
          return "⁰¹²³⁴⁵⁶⁷⁸⁹".charAt(Number(e));
        })
        .join("")
    : "parens" === t
      ? "(" + e + ")"
      : "[" + e + "]";
}
function _wgRefsSection() {
  const e = _wg(),
    t = _weDoc(),
    n = Array.prototype.slice.call(t.querySelectorAll(":scope > .we-p")),
    o = [e.refTitle, "References", "Reference list", "Works Cited", "Bibliography"].map(function (e) {
      return String(e).toLowerCase();
    });
  let a = null;
  for (let e = n.length - 1; e >= 0; e--)
    if (-1 !== o.indexOf(n[e].innerText.trim().toLowerCase())) {
      a = n[e];
      break;
    }
  if (!a) {
    ((a = document.createElement("p")), (a.className = "we-p"), (a.dataset.style = _weStyleId(["Heading1"]) || we.data.default), (a.textContent = e.refTitle));
    let n = t.lastElementChild;
    n && n.classList.contains("we-p") && !_weHasWords(n) ? t.insertBefore(a, n) : t.appendChild(a);
  }
  const i = [];
  for (let e = a.nextElementSibling; e; e = e.nextElementSibling)
    if (e.classList.contains("we-p") && _weHasWords(e)) i.push(e);
    else if (!e.classList.contains("we-p")) break;
  return { head: a, entries: i };
}
function _wgRefPara(e, t, n) {
  const o = document.createElement("p");
  ((o.className = "we-p"),
    (o.dataset.style = we.data.default),
    (o.dataset.ref = "1"),
    (o.innerHTML = _weEsc(e).replace(/\*([^*]+)\*/g, "<i>$1</i>") + (t ? " " + _weEsc(t) : "") + (n ? " " + _weEsc(n) : "")),
    (o.dataset.ind = "36"),
    (o.dataset.first = "-36"));
  try {
    ((o.style.paddingLeft = _wePx(36)), (o.style.textIndent = _wePx(-36)));
  } catch (e) {}
  return o;
}
function _wgRefId(e) {
  return (e && e.ref && (e.ref.doi || e.ref.url)) || (e && e.cite) || "";
}
function _wgGroupOf(e) {
  const t = function (e) {
    return String(e || "")
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "");
  };
  let n = String(e || "").trim();
  return (
    "(" === n.charAt(0) && ")" === n.slice(-1) && (n = n.slice(1, -1)),
    (n = n.trim()),
    "*" === n.charAt(0)
      ? "t:" + t(n.slice(1).split("*")[0])
      : /^[“"]/.test(n)
        ? "t:" + t(n.slice(1).split(/[”"]/)[0])
        : ((n = n.replace(/,?\s+(?:(?:1[5-9]|20)\d{2}[a-z]?|n\.\s?d\.(?:-[a-z])?|no date)(?:\s*,\s*(?:pp?|paras?|chap|ch|sec)\.?\s*[\w–\-]+)?\s*$/, "")),
          (n = n.replace(/^(?:[A-ZÀ-ɏ]\.\s*(?:-?[A-ZÀ-ɏ]\.\s*)*)/, "").trim()),
          t(n.split(/\s*(?:,|&|\band\b|\bet al\.?)\s*/)[0]))
  );
}
function _wgPageKeys() {
  const e = _weDoc();
  if (!e) return [];
  const t = Array.prototype.filter
      .call(e.querySelectorAll(":scope > .we-p"), function (e) {
        return !e.dataset.ref;
      })
      .map(function (e) {
        return e.innerText;
      })
      .join("\n"),
    n = [],
    o = /^[A-ZÀ-ɏ“"][^;()]{0,120}?,?\s+(?:(?:1[5-9]|20)\d{2}[a-z]?|n\.\s?d\.(?:-[a-z])?|no date)(?:\s*,\s*(?:p|pp|para|chap|ch|sec)\.?\s*[\w–\-]+)?$/;
  return (
    t.replace(/\(([^()]{2,400})\)/g, function (e, t) {
      return (
        t.split(";").forEach(function (e) {
          ((e = e.trim().replace(/^(?:see also|see|e\.g\.,?|cf\.)\s+/i, "")),
            o.test(e) && n.push("(" + e.replace(/\s*,\s*(?:p|pp|para|chap|ch|sec)\.?\s*[\w–\-]+$/, "") + ")"));
        }),
        e
      );
    }),
    t.replace(
      /([A-ZÀ-ɏ][\w'’\-]+(?:\s+(?:and|&)\s+[A-ZÀ-ɏ][\w'’\-]+|,?\s+et al\.)?)(?:['’]s)?\s*\(((?:1[5-9]|20)\d{2}[a-z]?|n\.\s?d\.(?:-[a-z])?)\)/g,
      function (e, t, o) {
        return (n.push("(" + t + ", " + o + ")"), e);
      },
    ),
    n
  );
}
function _wgKnown() {
  const e = _wg(),
    t = {},
    n = [];
  return (
    Object.keys(e.used || {}).forEach(function (o) {
      const a = e.used[o];
      ((t[a.key] = 1), n.push({ key: a.key, group: a.group || "", doi: a.doi || null, url: a.url || null }));
    }),
    _wgPageKeys().forEach(function (e) {
      t[e] || ((t[e] = 1), n.push({ key: e }));
    }),
    n.slice(0, 80)
  );
}
function _wgClash(e) {
  if (!e || !e.ref || e.marks) return "";
  const t = _wg(),
    n = _wgRefId(e),
    o = e.ref.group || _wgGroupOf(e.cite);
  if (!o) return "";
  const a = Object.keys(t.used || {});
  for (let e = 0; e < a.length; e++) {
    const i = t.used[a[e]];
    if (a[e] !== n && (i.group || _wgGroupOf(i.key)) === o) return i.key;
  }
  const i = {};
  a.forEach(function (e) {
    i[t.used[e].key] = 1;
  });
  const s = _wgPageKeys();
  for (let t = 0; t < s.length; t++) if (s[t] !== e.cite && !i[s[t]] && _wgGroupOf(s[t]) === o) return s[t];
  return "";
}
function _wgRefsPending() {
  const e = _wg(),
    t = [];
  return (
    e.items.forEach(function (n) {
      !n.added ||
        !n.ref ||
        (e.refs[_wgRefId(n)] && e.refs[_wgRefId(n)].added) ||
        t.some(function (e) {
          return _wgRefId(e) === _wgRefId(n);
        }) ||
        t.push(n);
    }),
    t
  );
}
function _wgPlaceRef(e) {
  const t = _wg(),
    n = _wgRefsSection(),
    o = e.ref.url || e.ref.pdf || "",
    a = e.marks ? _wgNum(e) : 0,
    i = a ? ("parens" === e.marks || "raised" === e.marks ? a + ". " : "[" + a + "] ") + e.ref.text : e.ref.text,
    s = i.replace(/\*/g, "") + (o ? " " + o : "") + (e.ref.after ? " " + e.ref.after : "");
  if (
    n.entries.some(function (e) {
      return e.innerText.trim().replace(/\s+/g, " ") === s.replace(/\s+/g, " ");
    })
  )
    return ((t.refs[_wgRefId(e)] = { added: !0, text: e.ref.text }), !1);
  const r = _wgRefPara(i, o, e.ref.after || ""),
    l = s.toLowerCase(),
    c = a
      ? n.entries.find(function (e) {
          return (
            (function (e) {
              const t = /^\s*\[?(\d{1,3})[\].]/.exec(e.innerText || "");
              return t ? Number(t[1]) : 0;
            })(e) > a
          );
        })
      : n.entries.find(function (e) {
          return e.innerText.trim().toLowerCase() > l;
        });
  return (
    c
      ? c.parentNode.insertBefore(r, c)
      : n.entries.length
        ? n.entries[n.entries.length - 1].parentNode.insertBefore(r, n.entries[n.entries.length - 1].nextSibling)
        : n.head.parentNode.insertBefore(r, n.head.nextSibling),
    (t.refs[_wgRefId(e)] = { added: !0, text: e.ref.text }),
    !0
  );
}
function weGuideRef(e) {
  const t = _wg(),
    n = t.items[e];
  n &&
    n.ref &&
    (_weSnap("paste"), _wgPlaceRef(n), _weNormalize(), _weRenumber(), _weChanged(), _wePagSoon(), _wgPaintList(), showToast("Reference added to your list."));
}
function weGuideRefsAll() {
  const e = _wg(),
    t = _wgRefsPending();
  if (!t.length) return;
  _weSnap("paste");
  let n = 0;
  (t.forEach(function (e) {
    _wgPlaceRef(e) && n++;
  }),
    _weNormalize(),
    _weRenumber(),
    _weChanged(),
    _wePagSoon(),
    _wgPaintList(),
    showToast(n + " reference" + (1 === n ? "" : "s") + " added under " + e.refTitle + ", in order."));
}
function _wgInsertHeading(e) {
  const t = _weDoc();
  _weSnap("paste");
  const n = document.createElement("p");
  ((n.className = "we-p"), (n.dataset.style = _weStyleId(["Heading1"]) || we.data.default), (n.textContent = e));
  const o = _wgHasRefs() ? _wgRefsSection() : null;
  if (o) t.insertBefore(n, o.head);
  else {
    let e = t.lastElementChild;
    e && e.classList.contains("we-p") && !_weHasWords(e) ? t.insertBefore(n, e) : t.appendChild(n);
  }
  const a = document.createElement("p");
  ((a.className = "we-p"),
    (a.dataset.style = we.data.default),
    (a.innerHTML = "<br>"),
    n.parentNode.insertBefore(a, n.nextSibling),
    _weCaretAt(a, !0),
    _weKeep(),
    _weNormalize(),
    _weRenumber(),
    _weChanged(),
    _wePagSoon());
}
function _wgHasRefs() {
  const e = _wg(),
    t = _weDoc(),
    n = [e.refTitle, "References", "Reference list", "Works Cited", "Bibliography"].map(function (e) {
      return String(e).toLowerCase();
    });
  return Array.prototype.some.call(t.querySelectorAll(":scope > .we-p"), function (e) {
    return -1 !== n.indexOf(e.innerText.trim().toLowerCase());
  });
}
function weGuideAdd(e) {
  const t = _wg(),
    n = t.items[e];
  if (!n || n.added) return;
  const o = _wgClash(n);
  if (o) return (showToast("Its citation matches one already in your page. Pick another statement.", 6e3), void _wgPaintList());
  const a = _wgSentence(n);
  _weBack();
  const i = window.getSelection();
  let s = i.rangeCount && _weDoc().contains(i.getRangeAt(0).commonAncestorContainer) ? _weParaOf(i.getRangeAt(0).startContainer) : null;
  if ((s && s.dataset.ref && (s = null), s && /title|heading/i.test(s.dataset.style || "") && (s = null), _weSnap("paste"), s)) {
    const e = i.getRangeAt(0);
    (e.collapse(!1), i.removeAllRanges(), i.addRange(e));
    const t = _wgTextBefore(e),
      n = _weHasWords(s) && t && !/\s$/.test(t) ? " " : "";
    document.execCommand("insertText", !1, n + a);
  } else {
    const e = document.createElement("p");
    ((e.className = "we-p"), (e.dataset.style = we.data.default), (e.textContent = a));
    const t = _weDoc(),
      n = _wgHasRefs() ? _wgRefsSection() : null;
    if (n) t.insertBefore(e, n.head);
    else {
      const n = t.lastElementChild;
      n && n.classList.contains("we-p") && !_weHasWords(n) ? t.insertBefore(e, n) : t.appendChild(e);
    }
    _weCaretAt(e, !1);
  }
  (_weKeep(),
    (n.added = !0),
    n.ref && (t.used[_wgRefId(n)] = { key: n.cite, group: n.ref.group || _wgGroupOf(n.cite), doi: n.ref.doi || null, url: n.ref.url || null }),
    _weNormalize(),
    _weRenumber(),
    _weChanged(),
    _wePagSoon(),
    _wgPaintList(),
    window.innerWidth < 900 ? (weGuideClose(), showToast("Added, with its citation", 4200)) : showToast("Added, with its citation"));
}
function _wgTextBefore(e) {
  try {
    const t = e.cloneRange();
    return (t.setStart(_weParaOf(e.startContainer), 0), t.toString());
  } catch (e) {
    return "";
  }
}
const WPR = { issues: [], done: {} };
function _wpText() {
  const e = window.getSelection(),
    t = e && e.rangeCount && _weDoc().contains(e.getRangeAt(0).commonAncestorContainer) ? e.toString().trim() : "";
  return t.length > 20 ? t : _weDoc().innerText.replace(/ /g, " ").trim();
}

function _wpApply(e) {
  const t = _weDoc(),
    n = Array.prototype.slice.call(t.querySelectorAll(".we-p"));
  for (const t of n) {
    const n = t.innerText.replace(/ /g, " ").indexOf(e.from);
    if (n < 0) continue;
    const o = document.createTreeWalker(t, NodeFilter.SHOW_TEXT, null);
    let a,
      i = 0,
      s = null,
      r = 0,
      l = null,
      c = 0;
    for (; (a = o.nextNode());) {
      const t = a.nodeValue.length;
      if ((!s && i + t > n && ((s = a), (r = n - i)), s && i + t >= n + e.from.length)) {
        ((l = a), (c = n + e.from.length - i));
        break;
      }
      i += t;
    }
    if (!s || !l) continue;
    const u = document.createRange();
    (u.setStart(s, r), u.setEnd(l, c));
    const d = window.getSelection();
    return (d.removeAllRanges(), d.addRange(u), document.execCommand("insertText", !1, e.to), !0);
  }
  return !1;
}
function weProofFix(e) {
  const t = WPR.issues[e];
  t && !WPR.done[e] && (_weSnap("ai"), (WPR.done[e] = _wpApply(t) ? "yes" : "gone"), _weNormalize(), _weRenumber(), _weChanged(), _wePagSoon(), _wpPaint());
}
function weProofSkip(e) {
  ((WPR.done[e] = "skip"), _wpPaint());
}
function weProofFixAll() {
  _weSnap("ai");
  let e = 0;
  (WPR.issues.forEach(function (t, n) {
    WPR.done[n] || ((WPR.done[n] = _wpApply(t) ? "yes" : "gone"), "yes" === WPR.done[n] && e++);
  }),
    _weNormalize(),
    _weRenumber(),
    _weChanged(),
    _wePagSoon(),
    _wpPaint(),
    showToast(e + (1 === e ? " fix" : " fixes") + " made."));
}
function weProofClose() {
  const e = document.getElementById("weProof");
  (e && (e.hidden = !0), _weAiShow("start"));
}
function _wePhone() {
  try {
    return window.innerWidth < 700 || (window.matchMedia("(pointer: coarse)").matches && Math.min(screen.width, screen.height) < 600);
  } catch (e) {
    return window.innerWidth < 700;
  }
}

function _we57NewId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

const WE57_BASE = { u: !1, caps: !1, left: 0, first: 0 };
function _we57S(e, t, n, o, a, i, s, r, l) {
  return Object.assign({}, WE57_BASE, { f: e, sz: t, b: n, i: o, c: a, align: i, before: s, after: r, line: l });
}
const WE57_DESIGNS = {
  academic: {
    name: "Academic",
    line: "Times New Roman 12, lines at 1.5, black headings",
    styles: {
      Normal: _we57S("Times New Roman", 12, !1, !1, null, "left", 0, 8, 1.5),
      Title: _we57S("Times New Roman", 16, !0, !1, null, "center", 0, 12, 1.15),
      Subtitle: _we57S("Times New Roman", 12, !1, !0, null, "center", 0, 12, 1.15),
      Heading1: _we57S("Times New Roman", 14, !0, !1, null, "left", 18, 6, 1.15),
      Heading2: _we57S("Times New Roman", 12, !0, !1, null, "left", 14, 4, 1.15),
      Heading3: _we57S("Times New Roman", 12, !0, !0, null, "left", 12, 4, 1.15),
      Caption: _we57S("Times New Roman", 10, !1, !0, null, "left", 0, 10, 1),
      TOCHeading: _we57S("Times New Roman", 14, !0, !1, null, "left", 18, 6, 1.15),
    },
  },
  modern: {
    name: "Modern",
    line: "Arial 11, dark blue headings",
    styles: {
      Normal: _we57S("Arial", 11, !1, !1, null, "left", 0, 8, 1.4),
      Title: _we57S("Arial", 22, !0, !1, "1F3864", "left", 0, 6, 1.1),
      Subtitle: _we57S("Arial", 12, !1, !1, "595959", "left", 0, 14, 1.15),
      Heading1: _we57S("Arial", 16, !0, !1, "1F3864", "left", 20, 6, 1.15),
      Heading2: _we57S("Arial", 14, !0, !1, "1F3864", "left", 14, 4, 1.15),
      Heading3: _we57S("Arial", 12, !0, !1, "404040", "left", 12, 4, 1.15),
      Caption: _we57S("Arial", 9, !1, !1, "595959", "left", 0, 10, 1),
      TOCHeading: _we57S("Arial", 16, !0, !1, "1F3864", "left", 20, 6, 1.15),
    },
  },
  classic: {
    name: "Classic",
    line: "Georgia 11, a quiet centred title",
    styles: {
      Normal: _we57S("Georgia", 11, !1, !1, null, "left", 0, 8, 1.5),
      Title: _we57S("Georgia", 20, !1, !1, null, "center", 0, 8, 1.15),
      Subtitle: _we57S("Georgia", 12, !1, !0, "595959", "center", 0, 16, 1.15),
      Heading1: _we57S("Georgia", 14, !0, !1, null, "left", 18, 6, 1.15),
      Heading2: _we57S("Georgia", 12, !0, !1, null, "left", 14, 4, 1.15),
      Heading3: _we57S("Georgia", 11, !0, !0, null, "left", 12, 4, 1.15),
      Caption: _we57S("Georgia", 9, !1, !0, "595959", "left", 0, 10, 1),
      TOCHeading: _we57S("Georgia", 14, !0, !1, null, "left", 18, 6, 1.15),
    },
  },
};
function _we57Put(e) {
  const t = WE57_DESIGNS[e],
    n = we && we.data && we.data.styles;
  if (!t || !n) return !1;
  const o = {};
  return (
    Object.keys(t.styles).forEach(function (e) {
      n[e] && (Object.assign(n[e], t.styles[e]), (o[e] = Object.assign({}, t.styles[e])), delete o[e].left, delete o[e].first);
    }),
    (we.design = e),
    (we.restyle = o),
    !0
  );
}
function _we57Letter() {
  try {
    return /^(en-US|en-CA|fr-CA|es-MX|es-US|en-PH|fil|es-CO|es-CL|es-VE|es-PA|es-GT|es-CR|es-DO|es-SV|es-HN|es-NI)/i.test(navigator.language || "");
  } catch (e) {
    return !1;
  }
}
function _we57Start(e) {
  _we57Put("academic");
  const t = _we57Letter() ? "Letter" : "A4",
    n = WE_PAPERS[t];
  ((we.page = Object.assign({}, we.data.page, { w: n[0], h: n[1], ml: 72, mr: 72, mt: 72, mb: 72 })),
    (we.pageSet = { size: t, orient: "portrait", margins: [72, 72, 72, 72] }),
    (we.tpl57 = WE57_TEMPLATES[e] ? e : ""),
    we.tpl57 && (we.name = WE57_TEMPLATES[e].file));
}
const WE57_TEMPLATES = {
  essay: {
    name: "Essay",
    file: "Essay",
    lines: [
      ["Title", "[Essay title]", "ph"],
      ["Subtitle", "[Your name, your course, the date]", "ph"],
      ["Heading1", "Introduction"],
      ["Normal", "[Say what the essay is about, and what you will argue.]", "ph"],
      ["Heading1", "[First main point]", "ph"],
      ["Normal", "[One point in each paragraph, with the evidence for it.]", "ph"],
      ["Heading1", "[Second main point]", "ph"],
      ["Normal", "[Go on in the same way.]", "ph"],
      ["Heading1", "Conclusion"],
      ["Normal", "[Bring your points together and answer the question.]", "ph"],
      ["Heading1", "References"],
      ["Normal", "[Every source you used, in the style your course asks for.]", "ph"],
    ],
  },
  report: {
    name: "Report",
    file: "Report",
    lines: [
      ["Title", "[Report title]", "ph"],
      ["Subtitle", "[Prepared by, for whom, the date]", "ph"],
      ["Heading1", "Summary"],
      ["Normal", "[The whole report in a few sentences: what was looked at, what was found, what should be done.]", "ph"],
      ["Heading1", "Background"],
      ["Normal", "[Why this report was needed.]", "ph"],
      ["Heading1", "Findings"],
      ["Heading2", "[First finding]", "ph"],
      ["Normal", "[What was found, with the figures or examples that show it.]", "ph"],
      ["Heading2", "[Second finding]", "ph"],
      ["Normal", "[Go on in the same way.]", "ph"],
      ["Heading1", "Recommendations"],
      ["Normal", "[What should be done first.]", "ph n"],
      ["Normal", "[What should be done next.]", "ph n"],
    ],
  },
  letter: {
    name: "Letter",
    file: "Letter",
    lines: [
      ["Normal", "[Your address]", "ph r"],
      ["Normal", "[The date]", "ph r"],
      ["Normal", "[The name and title of the person you are writing to]", "ph"],
      ["Normal", "[Their address]", "ph"],
      ["Normal", "Dear [name],", "ph"],
      ["Normal", "[Say why you are writing, in the first sentence.]", "ph"],
      ["Normal", "[Give the details the reader needs.]", "ph"],
      ["Normal", "[Say what you would like to happen next.]", "ph"],
      ["Normal", "Yours faithfully,"],
      ["Normal", "[Your name]", "ph"],
    ],
  },
  cv: {
    name: "CV",
    file: "CV",
    lines: [
      ["Title", "[Your name]", "ph"],
      ["Subtitle", "[Phone, email, town]", "ph"],
      ["Heading1", "Profile"],
      ["Normal", "[Two or three sentences: who you are and what you are looking for.]", "ph"],
      ["Heading1", "Education"],
      ["Normal", "[Qualification, school, years]", "ph b"],
      ["Normal", "[Qualification, school, years]", "ph b"],
      ["Heading1", "Experience"],
      ["Normal", "[Job or placement, where, when, and what you did]", "ph b"],
      ["Normal", "[Job or placement, where, when, and what you did]", "ph b"],
      ["Heading1", "Skills"],
      ["Normal", "[A skill, with where you used it]", "ph b"],
      ["Normal", "[A skill, with where you used it]", "ph b"],
      ["Heading1", "Referees"],
      ["Normal", "[Name, position, phone or email]", "ph b"],
    ],
  },
  minutes: {
    name: "Minutes",
    file: "Minutes",
    lines: [
      ["Title", "Minutes of [the meeting]", "ph"],
      ["Subtitle", "[The date, the time, the place]", "ph"],
      ["Heading1", "Present"],
      ["Normal", "[Name]", "ph b"],
      ["Normal", "[Name]", "ph b"],
      ["Heading1", "Apologies"],
      ["Normal", "[Name]", "ph b"],
      ["Heading1", "Matters discussed"],
      ["Normal", "[What was discussed, and what was agreed.]", "ph n"],
      ["Normal", "[What was discussed, and what was agreed.]", "ph n"],
      ["Heading1", "Actions"],
      ["Normal", "[What will be done, by whom, by when]", "ph b"],
      ["Heading1", "Next meeting"],
      ["Normal", "[The date, the time, the place]", "ph"],
    ],
  },
};

function _we57Ph() {
  we &&
    _weDoc()
      .querySelectorAll(".we-p[data-ph]")
      .forEach(function (e) {
        e.textContent !== e.dataset.ph && delete e.dataset.ph;
      });
}
function we57Design(e) {
  if (we) {
    if ((_weMenusClose(), "file" === e)) {
      if (!we.styles0) return;
      (Object.keys(we.styles0).forEach(function (e) {
        we.data.styles[e] && (we.data.styles[e] = JSON.parse(JSON.stringify(we.styles0[e])));
      }),
        (we.design = ""),
        (we.restyle = null));
    } else if (!_we57Put(e)) return;
    _weStylesCss();
    try {
      _weToolState();
    } catch (e) {}
    try {
      wxPaint();
    } catch (e) {}
    _weChanged();
    try {
      _wePagSoon();
    } catch (e) {}
    wxTools();
  }
}

function we57Cover() {
  if (!we) return;
  const e = _weDoc();
  if (e.querySelector(".we-p[data-cover57]")) return void showToast("This document already has a cover page, at its start.");
  _weSnap("cover");
  const t = function (e) {
      return !!(we.data.styles || {})[e];
    },
    n = t("Title") ? "Title" : we.data.default,
    o = t("Subtitle") ? "Subtitle" : we.data.default,
    a = function (e, t, n) {
      return '<p class="we-p" data-style="' + _weEsc(e) + '" data-align="center" data-ph="' + _weEsc(t) + '"' + (n || "") + ">" + _weEsc(t) + "</p>";
    },
    i = '<p class="we-p" data-style="' + _weEsc(we.data.default) + '" data-align="center"><br></p>',
    s =
      a(we.data.default, "[Your school, college or organisation]", ' data-cover57="1"') +
      i +
      i +
      i +
      a(n, "[The title of your work]") +
      a(o, "[What it is: an assignment, a report, a project]") +
      i +
      i +
      a(we.data.default, "[Your name]") +
      a(we.data.default, "[Your number, class or course]") +
      i +
      a(we.data.default, "[Who it is for]") +
      a(we.data.default, "[The date]");
  e.insertAdjacentHTML("afterbegin", s);
  let r = e.children[(s.match(/<p /g) || []).length];
  if (!r || !r.classList.contains("we-p")) {
    const t = document.createElement("p");
    ((t.className = "we-p"), (t.dataset.style = we.data.default), (t.innerHTML = "<br>"), e.insertBefore(t, r || null), (r = t));
  }
  ((r.dataset.pb = "1"), _weRenumber(), _weChanged());
  try {
    _wePagSoon();
  } catch (e) {}
  try {
    let t = e.parentElement;
    for (; t && t !== document.body && !/(auto|scroll)/.test(getComputedStyle(t).overflowY);) t = t.parentElement;
    t && t !== document.body ? (t.scrollTop = 0) : e.firstElementChild.scrollIntoView({ block: "center" });
  } catch (e) {}
  showToast("Cover page added. Tap a line to type.", 4200);
}

document.addEventListener("input", function (e) {
  we && e.target && "weDoc" === e.target.id && _we57Ph();
});

_wePlan315 = (function (e) {
  return function (t) {
    const n = e.apply(this, arguments);
    return (we && we.restyle && (t.restyle = we.restyle), n);
  };
})(_wePlan315);

_weStoreNow = (function (e) {
  return function () {
    const t = we,
      n = t && t.legacy57,
      o = t ? _weSessionId() : "";
    return (
      t && (t.dirty || t.savedAt) && (t.kept57 = !0),
      Promise.resolve(e.apply(this, arguments)).then(function (e) {
        try {
          if ((n && t && ((t.legacy57 = ""), _w57Delete(n)), t && t.drop57 && o))
            return _w57Delete(o).then(function () {
              try {
                (w57Hub(), homeContinueRefresh());
              } catch (e) {}
              return e;
            });
          _w57Prune();
        } catch (e) {}
        return e;
      })
    );
  };
})(_weStoreNow);
_weResumeRefresh = (function (e) {
  return function () {
    const t = e.apply(this, arguments);
    try {
      w57Hub();
    } catch (e) {}
    return t;
  };
})(_weResumeRefresh);
const WE58 = { painter: null, sticky: !1, fitRaf: 0, textOnly: !1, ctxAt: null, fonts: null };
function _we58Svg(e) {
  return (
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    e +
    "</svg>"
  );
}
const WE58_IC = {
  paste: '<path d="M9 4h6v3H9z"/><path d="M15 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"/><path d="M9 12h6M9 16h4"/>',
  cut: '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8.2 16 19 4M15.8 16 5 4"/>',
  copy: '<rect x="9" y="9" width="11" height="12" rx="2"/><path d="M15 9V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h3"/>',
  brush: '<rect x="4" y="3" width="13" height="6" rx="1.5"/><path d="M17 6h2.5v5H11v3"/><rect x="9.5" y="14" width="3" height="7" rx="1"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  keys: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
  page: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/>',
  width: '<path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  open: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  save: '<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M8 3v5h7V3M8 21v-7h8v7"/>',
  pdf: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h1.5a1.5 1.5 0 0 1 0 3H9v-3zM9 16v2"/>',
  print: '<path d="M7 9V3h10v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M7 14h10v7H7z"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  rename: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
};
function _we58Mod() {
  return /Mac|iPhone|iPad/.test(navigator.platform || "") ? "⌘" : "Ctrl";
}

const WE58_FONTS = [
    "Aptos",
    "Arial",
    "Calibri",
    "Cambria",
    "Century Gothic",
    "Courier New",
    "Garamond",
    "Georgia",
    "Helvetica",
    "Palatino Linotype",
    "Segoe UI",
    "Tahoma",
    "Times New Roman",
    "Trebuchet MS",
    "Verdana",
  ],
  WE58_SIZES = [8, 9, 10, 10.5, 11, 12, 14, 16, 18, 20, 22, 24, 26, 28, 36, 48, 72];

function _we58DocFonts() {
  const e = [];
  try {
    (Object.keys(we.data.styles || {}).forEach(function (t) {
      const n = (we.data.styles[t] || {}).f;
      n && e.indexOf(n) < 0 && e.push(n);
    }),
      _weDoc()
        .querySelectorAll("[data-f]")
        .forEach(function (t) {
          const n = t.dataset.f;
          n && e.indexOf(n) < 0 && e.push(n);
        }));
  } catch (e) {}
  return e.slice(0, 8);
}

function we58Cut() {
  if (!we) return;
  _weBack();
  const e = window.getSelection();
  if (!e.rangeCount || e.isCollapsed) return void showToast("Select the words to cut first.");
  _weSnap("cut");
  let t = !1;
  try {
    t = document.execCommand("cut");
  } catch (e) {}
  t ? (_weNormalize(), _weChanged(), _weFocusDoc()) : showToast("Press " + _we58Mod() + "+X to cut: your browser keeps the clipboard to itself.");
}
function we58Copy() {
  if (!we) return;
  _weBack();
  const e = window.getSelection();
  if (!e.rangeCount || e.isCollapsed) return void showToast("Select the words to copy first.");
  let t = !1;
  try {
    t = document.execCommand("copy");
  } catch (e) {}
  (showToast(t ? "Copied." : "Press " + _we58Mod() + "+C to copy: your browser keeps the clipboard to itself."), _weFocusDoc());
}
async function we58Paste(e) {
  if (!we) return;
  _weBack();
  const t = function () {
    (showToast("Press " + _we58Mod() + (e ? "+Shift" : "") + "+V to paste: your browser asks you to use the keys for that."), _weFocusDoc());
  };
  if (navigator.clipboard)
    try {
      if (!e && navigator.clipboard.read) {
        const e = await navigator.clipboard.read();
        for (const t of e) {
          const e = t.types.find(function (e) {
            return /^image\//.test(e);
          });
          if (t.types.indexOf("text/html") >= 0) {
            const e = await (await t.getType("text/html")).text();
            return (_weBack(), void _we58PasteHtml(e));
          }
          if (e) {
            const n = await t.getType(e);
            return (_weBack(), void _weInsertPicture(new File([n], "pasted." + e.split("/")[1], { type: e })));
          }
        }
      }
      const t = navigator.clipboard.readText ? await navigator.clipboard.readText() : "";
      (_weBack(), t ? _we58PasteText(t) : showToast("There's nothing to paste."));
    } catch (e) {
      t();
    }
  else t();
}
function _we58PasteText(e) {
  _wePaste({
    preventDefault: function () {},
    clipboardData: {
      files: [],
      getData: function (t) {
        return "text/plain" === t ? e : "";
      },
    },
  });
}

const WE58_BLOCK = /^(P|DIV|H[1-6]|LI|UL|OL|TABLE|BLOCKQUOTE|PRE|SECTION|ARTICLE|HEADER|FOOTER|MAIN|ASIDE|NAV|FIGURE|FIGCAPTION|DL|DT|DD|HR|ADDRESS|CENTER)$/,
  WE58_BLOCK_SEL =
    "p,div,h1,h2,h3,h4,h5,h6,li,ul,ol,table,blockquote,pre,section,article,header,footer,main,aside,nav,figure,figcaption,dl,dt,dd,hr,address,center";
function _we58WordLists(e) {
  const t = function (e) {
    return /mso-list\s*:\s*ignore/i.test(e.getAttribute("style") || "");
  };
  (e.querySelectorAll("[style*='mso-list']").forEach(function (e) {
    const n = /mso-list\s*:\s*(l\d+)\s+level(\d+)/i.exec(e.getAttribute("style") || "");
    if (!n || t(e)) return;
    let o = "";
    (e.querySelectorAll("[style]").forEach(function (e) {
      !o && t(e) && (o = e.textContent.replace(/\u00a0/g, " "));
    }),
      e.setAttribute("data-we58-list", /^\s*([0-9]{1,3}|[ivxlcdm]{1,6}|[a-z])[.)]/i.test(o) ? "number" : "bullet"),
      e.setAttribute("data-we58-level", String(Math.max(0, Math.min(8, Number(n[2]) - 1)))),
      e.setAttribute("data-we58-lid", n[1].toLowerCase()));
  }),
    Array.prototype.slice.call(e.querySelectorAll("[style*='mso-list']")).forEach(function (e) {
      if (!t(e)) return;
      let n = e.parentNode;
      for (e.remove(); n && 1 === n.nodeType && "SPAN" === n.tagName && !n.textContent.replace(/\u00a0/g, "").trim() && !n.querySelector("img,br");) {
        const e = n.parentNode;
        (n.remove(), (n = e));
      }
    }));
}
function _we58StyleFor(e) {
  const t = we.data.styles || {},
    n =
      {
        H1: ["Heading1"],
        H2: ["Heading2"],
        H3: ["Heading3", "Heading2"],
        H4: ["Heading4", "Heading3"],
        H5: ["Heading5", "Heading3"],
        H6: ["Heading6", "Heading3"],
        BLOCKQUOTE: ["Quote", "IntenseQuote"],
      }[e] || [];
  for (let e = 0; e < n.length; e++) if (t[n[e]]) return n[e];
  return n.length && /^H/.test(e) ? "Heading" + Math.min(3, Number(e[1]) || 1) : we.data.default;
}
function _we58Inline(e, t, n) {
  for (let o = e.firstChild; o; o = o.nextSibling) {
    if (3 === o.nodeType) {
      const e = o.nodeValue.replace(/[\r\n\t ]+/g, " ");
      e && t.appendChild(document.createTextNode(e));
      continue;
    }
    if (1 !== o.nodeType) continue;
    const e = o.tagName;
    if (
      /^(SCRIPT|STYLE|META|LINK|TITLE|NOSCRIPT|TEMPLATE|IFRAME|OBJECT|EMBED|SVG|CANVAS|VIDEO|AUDIO|BUTTON|INPUT|SELECT|TEXTAREA)$/.test(e) ||
      /^O:P$/i.test(o.nodeName)
    )
      continue;
    const own = _wxPasted(o);
    if (own) {
      t.appendChild(own);
      continue;
    }
    if ("IMG" === e) {
      n.pics++;
      continue;
    }
    if ("BR" === e) {
      t.appendChild(document.createElement("br"));
      continue;
    }
    if (WE58_BLOCK.test(e)) {
      _we58Inline(o, t, n);
      continue;
    }
    const a = o.getAttribute("style") || "",
      i = function (e) {
        const t = a.match(new RegExp("(?:^|;)\\s*" + e + "\\s*:\\s*([^;]+)", "i"));
        return t ? t[1].trim() : "";
      };
    let s = t;
    const r = function (e) {
        const t = document.createElement(e);
        (s.appendChild(t), (s = t));
      },
      l = i("font-weight"),
      c = i("font-style"),
      u = i("text-decoration") + " " + i("text-decoration-line");
    (("B" === e || "STRONG" === e ? !/normal|^[1-5]00$/.test(l) : l && ("bold" === l || "bolder" === l || Number(l) >= 600)) && r("b"),
      ("I" === e || "EM" === e || /italic|oblique/.test(c)) && r("i"),
      ("U" === e || /underline/.test(u)) && r("u"),
      ("S" === e || "STRIKE" === e || "DEL" === e || /line-through/.test(u)) && r("s"));
    const d = i("vertical-align");
    if (("SUP" === e || "super" === d ? r("sup") : ("SUB" !== e && "sub" !== d) || r("sub"), "A" === e)) {
      const e = (o.getAttribute("href") || "").trim();
      /^(https?:|mailto:|#)/i.test(e) && (r("a"), s.setAttribute("href", e), (s.className = "we-a"));
    }
    const w = _weHex(i("color") || ("FONT" === e ? o.getAttribute("color") : ""));
    w &&
      !/^(000000|0D0D0D|111111|1A1A1A|222222|202124|262626|333333)$/.test(w) &&
      "A" !== e &&
      (r("span"), s.setAttribute("data-w314", ""), (s.dataset.c = w), (s.style.color = "#" + w));
    const p = (i("font-family") || ("FONT" === e && o.getAttribute("face")) || "").split(",")[0].replace(/["']/g, "").trim();
    p &&
      /^[\w .\-]{1,60}$/.test(p) &&
      !/^(inherit|initial|sans-serif|serif|monospace|system-ui|-apple-system|var\()/i.test(p) &&
      p !== n.baseFont &&
      (r("span"), s.setAttribute("data-w314", ""), (s.dataset.f = p), (s.style.fontFamily = _weFont(p)));
    const h = i("font-size"),
      f = /pt$/.test(h) ? parseFloat(h) : /px$/.test(h) ? 0.75 * parseFloat(h) : 0;
    if (f >= 6 && f <= 96 && Math.abs(f - n.baseSize) > 0.4) {
      const e = Math.round(2 * f) / 2;
      (r("span"), s.setAttribute("data-w314", ""), (s.dataset.z = String(e)), (s.style.fontSize = _wePx(e)));
    }
    _we58Inline(o, s, n);
  }
}
function _we58Para(e, t) {
  const n = document.createElement("p");
  return (
    (n.className = "we-p"),
    (n.dataset.style = e || we.data.default),
    Object.keys(t || {}).forEach(function (e) {
      null != t[e] && "" !== t[e] && (n.dataset[e] = t[e]);
    }),
    n
  );
}
function _we58Blocks(e, t, n, o) {
  let a = null;
  const i = function () {
    (a && (a.textContent.trim() || a.querySelector("br")) && n.push(a), (a = null));
  };
  for (let s = e.firstChild; s; s = s.nextSibling) {
    if (1 === s.nodeType && !WE58_BLOCK.test(s.tagName) && s.querySelector(WE58_BLOCK_SEL)) {
      (i(), _we58Blocks(s, t, n, o));
      continue;
    }
    if (3 === s.nodeType || (1 === s.nodeType && !WE58_BLOCK.test(s.tagName))) {
      if (3 === s.nodeType && !s.nodeValue.trim() && !a) continue;
      if (1 === s.nodeType && /^(SCRIPT|STYLE|META|LINK|TITLE|TEMPLATE)$/.test(s.tagName)) continue;
      a || (a = _we58Para(we.data.default));
      const n = e.ownerDocument.createElement("div");
      (n.appendChild(s.cloneNode(!0)), _we58Inline(n, a, t));
      continue;
    }
    i();
    const r = s.tagName;
    if ("UL" === r || "OL" === r) _we58List(s, t, n, 0, o);
    else if ("TABLE" === r)
      o || t.depth > 0
        ? s.querySelectorAll("tr").forEach(function (e) {
            const t = _we58Para(we.data.default);
            ((t.textContent = Array.prototype.map
              .call(e.children, function (e) {
                return e.textContent.trim();
              })
              .join("\t")),
              n.push(t));
          })
        : n.push(_we58Table(s, t));
    else if ("PRE" === r)
      s.textContent
        .replace(/\r\n?/g, "\n")
        .split("\n")
        .forEach(function (e) {
          const t = _we58Para(we.data.default),
            o = document.createElement("span");
          (o.setAttribute("data-w314", ""),
            (o.dataset.f = "Courier New"),
            (o.style.fontFamily = _weFont("Courier New")),
            (o.textContent = e || "​"),
            t.appendChild(o),
            n.push(t));
        });
    else {
      if ("HR" === r) continue;
      if (
        /^(DIV|SECTION|ARTICLE|HEADER|FOOTER|MAIN|ASIDE|NAV|FIGURE|DL|ADDRESS|CENTER)$/.test(r) &&
        Array.prototype.some.call(s.children, function (e) {
          return WE58_BLOCK.test(e.tagName);
        })
      )
        _we58Blocks(s, t, n, o);
      else if (s.hasAttribute("data-we58-list") && !o) {
        const e = s.getAttribute("data-we58-list"),
          o = s.getAttribute("data-we58-lid");
        "number" !== e || t.nums[o] || (t.nums[o] = "new" + we.nums++);
        const a = _we58Para(we.data.default, { list: e, level: s.getAttribute("data-we58-level"), num: "number" === e ? t.nums[o] : "" });
        (_we58Inline(s, a, t), a.textContent.replace(/\u00a0/g, " ").trim() && n.push(a));
      } else {
        const e =
            ((s.getAttribute("style") || "").match(/text-align\s*:\s*(left|center|right|justify)/i) || [])[1] || (s.getAttribute("align") || "").toLowerCase(),
          o = _we58Para(/^H[1-6]$|^BLOCKQUOTE$/.test(r) ? _we58StyleFor(r) : we.data.default, { align: /^(center|right|justify)$/.test(e) ? e : "" });
        (_we58Inline(s, o, t), (o.textContent.replace(/ /g, " ").trim() || o.querySelector("br")) && n.push(o));
      }
    }
  }
  i();
}
function _we58List(e, t, n, o, a) {
  const i = "OL" === e.tagName ? "number" : "bullet",
    s = "number" === i ? "new" + we.nums++ : "";
  Array.prototype.forEach.call(e.children, function (r) {
    if ("LI" !== r.tagName) return;
    const l = _we58Para(we.data.default, a ? {} : { list: i, level: String(Math.min(8, o)), num: s }),
      c = [];
    for (let n = r.firstChild; n; n = n.nextSibling)
      if (1 !== n.nodeType || ("UL" !== n.tagName && "OL" !== n.tagName)) {
        const o = e.ownerDocument.createElement("div");
        (o.appendChild(n.cloneNode(!0)), _we58Inline(o, l, t));
      } else c.push(n);
    (l.textContent.trim() && n.push(l),
      c.forEach(function (e) {
        _we58List(e, t, n, o + 1, a);
      }));
  });
}
function _we58Table(e, t) {
  const n = Array.prototype.filter
      .call(e.querySelectorAll("tr"), function (t) {
        return t.closest("table") === e;
      })
      .slice(0, 300),
    o = Math.max(
      1,
      Math.min(
        40,
        Math.max.apply(
          null,
          n
            .map(function (e) {
              return e.children.length;
            })
            .concat([1]),
        ),
      ),
    ),
    a = document.createElement("div");
  a.innerHTML = _weNewTableHtml(Math.max(1, n.length), o);
  const i = a.firstElementChild,
    s = i.querySelectorAll(":scope > table > tbody > tr");
  return (
    n.forEach(function (e, n) {
      Array.prototype.forEach.call(e.children, function (e, a) {
        if (a >= o) return;
        const i = s[n] && s[n].children[a] && s[n].children[a].querySelector(".we-cell");
        if (!i) return;
        const r = [];
        (t.depth++,
          _we58Blocks(e, t, r, !0),
          t.depth--,
          r.length &&
            ((i.innerHTML = ""),
            r.forEach(function (e) {
              i.appendChild(e);
            })));
      });
    }),
    i
  );
}
function _we58PasteHtml(e) {
  if (!we) return;
  const t = window.getSelection();
  (t.rangeCount && _weDoc().contains(t.getRangeAt(0).commonAncestorContainer)) || _weFocusDoc();
  const n = window.getSelection().rangeCount ? window.getSelection().getRangeAt(0) : null,
    o = n && _weParaOf(n.startContainer);
  if (!o || o.classList.contains("we-lockp") || (o.closest && o.closest(".we-locked"))) return void showToast("Put the cursor where the words should go.");
  const a = new DOMParser().parseFromString(String(e || ""), "text/html");
  _we58WordLists(a);
  const i = (we.data.styles || {})[we.data.default] || {},
    s = { pics: 0, depth: 0, baseFont: i.f || "", baseSize: i.sz || 11, nums: {} },
    r = [];
  if ((_we58Blocks(a.body, s, r, !!o.closest(".we-cell")), !r.length)) {
    const e = (a.body.textContent || "").trim();
    return void (e && _we58PasteText(e));
  }
  _weSnap("paste");
  const l = n;
  l.collapsed || l.deleteContents();
  let c;
  if (1 === r.length && r[0].classList.contains("we-p") && !r[0].dataset.list && r[0].dataset.style === we.data.default && !r[0].dataset.align) {
    const e = document.createDocumentFragment(),
      n = r[0];
    for (; n.firstChild;) e.appendChild(n.firstChild);
    if (((c = e.lastChild), l.insertNode(e), c)) {
      const e = document.createRange();
      (e.setStartAfter(c), e.collapse(!0), t.removeAllRanges(), t.addRange(e));
    }
  } else {
    const e = document.createRange();
    (e.setStart(l.startContainer, l.startOffset), e.setEnd(o, o.childNodes.length));
    const t = e.extractContents(),
      n = o.cloneNode(!1);
    (delete n.dataset.id, o.dataset.id && (n.dataset.from = o.dataset.id), n.appendChild(t));
    let a = o;
    const i = !_weHasWords(o);
    (r.forEach(function (e) {
      (a.parentNode.insertBefore(e, a.nextSibling), (a = e));
    }),
      _weHasWords(n) && a.parentNode.insertBefore(n, a.nextSibling),
      i && o.parentNode && !o.dataset.id ? o.remove() : _weFixEmpty(o),
      (c = r[r.length - 1]));
    const s = c.classList.contains("we-p") ? c : c.querySelector(".we-cell .we-p:last-of-type") || c;
    if (c.classList.contains("we-tbl") && !c.nextElementSibling) {
      const e = _we58Para(we.data.default);
      ((e.innerHTML = "<br>"), c.parentNode.insertBefore(e, c.nextSibling));
    }
    (_weCaretAt(s, !1), _weRenumber());
  }
  (_weNormalize(),
    _weChanged(),
    _wePagSoon(),
    s.pics &&
      showToast(
        1 === s.pics
          ? "The picture in what you pasted was left out: paste it on its own."
          : "The " + s.pics + " pictures in what you pasted were left out: paste each on its own.",
        5e3,
      ));
}
function _we58FmtHere() {
  const e = window.getSelection();
  if (!e.rangeCount) return null;
  let t = e.anchorNode,
    n = _weParaOf(t);
  if (!n || !_weDoc().contains(n)) return null;
  if (3 !== t.nodeType) {
    const o = document.createTreeWalker(n, NodeFilter.SHOW_TEXT, null);
    let a,
      i = null;
    for (; (a = o.nextNode()) && !(a.nodeValue.replace(/​/g, "") && ((i = a), e.anchorNode.contains && e.anchorNode.contains(a))););
    t = i;
  }
  return { f: t ? _weFmt(t, n) : {}, style: n.dataset.style, align: n.dataset.align || "" };
}
function we58Painter(e) {
  if (!we) return;
  const t = document.getElementById("we58Painter");
  if (WE58.painter && (!e || WE58.sticky)) return void _we58PainterOff();
  _weBack();
  const n = _we58FmtHere();
  n
    ? ((WE58.painter = n),
      (WE58.sticky = !!e),
      t && t.setAttribute("aria-pressed", "true"),
      document.getElementById("wordEd").classList.add("we58-painting"),
      showToast(e ? "Format Painter stays on: select words to give them this look. Esc stops." : "Now select the words that should look like these.", 3500),
      _weFocusDoc())
    : showToast("Put the cursor in the words whose look you want to copy.");
}
function _we58PainterOff() {
  ((WE58.painter = null), (WE58.sticky = !1));
  const e = document.getElementById("we58Painter");
  e && e.setAttribute("aria-pressed", "false");
  const t = document.getElementById("wordEd");
  t && t.classList.remove("we58-painting");
}
function _we58Paint() {
  const e = WE58.painter,
    t = window.getSelection();
  if (!e || !t.rangeCount || t.isCollapsed || !_weDoc().contains(t.getRangeAt(0).commonAncestorContainer)) return;
  const n = _weSelParas();
  (_weKeep(), weClearFmt(), _weKeep());
  const o = e.f || {};
  if (
    ([
      ["b", "bold"],
      ["i", "italic"],
      ["u", "underline"],
      ["s", "strikeThrough"],
    ].forEach(function (e) {
      if (o[e[0]])
        try {
          document.execCommand(e[1], !1, null);
        } catch (e) {}
    }),
    "sup" === o.va || "sub" === o.va)
  )
    try {
      document.execCommand("sup" === o.va ? "superscript" : "subscript", !1, null);
    } catch (e) {}
  (_weKeep(),
    o.c && (_weWrapSel("c", o.c, { color: "#" + o.c }), _weKeep()),
    o.f && (_weWrapSel("f", o.f, { fontFamily: _weFont(o.f) }), _weKeep()),
    o.z && (_weWrapSel("z", String(o.z), { fontSize: _wePx(o.z) }), _weKeep()),
    o.hl && WE_HL[o.hl] && (_weWrapSel("hl", o.hl, { background: WE_HL[o.hl] }), _weKeep()),
    n.forEach(function (t) {
      (e.style && t.dataset.style !== e.style && !t.classList.contains("we-lockp") && ((t.dataset.style = e.style), t.removeAttribute("style")),
        e.align ? (t.dataset.align = e.align) : delete t.dataset.align);
    }),
    _weChanged(),
    _weToolState(),
    WE58.sticky || _we58PainterOff());
}
_wePaste = (function (e) {
  try {
    (_weDoc().removeEventListener("paste", e),
      _weDoc().addEventListener("paste", function (e) {
        return _wePaste(e);
      }));
  } catch (e) {}
  return function (t) {
    const n = t && t.clipboardData,
      o = n && n.getData && !WE58.textOnly ? n.getData("text/html") : "",
      a =
        n &&
        Array.prototype.some.call(n.files || [], function (e) {
          return /^image\//.test(e.type);
        });
    return ((WE58.textOnly = !1), o && !a && we ? (t.preventDefault(), void _we58PasteHtml(o)) : e.apply(this, arguments));
  };
})(_wePaste);
document.addEventListener("mouseup", function (e) {
  WE58.painter && e.target.closest && e.target.closest("#weDoc") && setTimeout(_we58Paint, 0);
});
document.addEventListener("keyup", function (e) {
  WE58.painter && e.shiftKey && /^Arrow|^Home$|^End$/.test(e.key) && _we58Paint();
});

function _we58Safe() {
  let e = document.getElementById("we58SafeProbe");
  e ||
    ((e = document.createElement("div")),
    (e.id = "we58SafeProbe"),
    e.setAttribute("aria-hidden", "true"),
    (e.style.cssText =
      "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)"),
    document.body.appendChild(e));
  const t = getComputedStyle(e);
  return {
    top: parseFloat(t.paddingTop) || 0,
    right: parseFloat(t.paddingRight) || 0,
    bottom: parseFloat(t.paddingBottom) || 0,
    left: parseFloat(t.paddingLeft) || 0,
  };
}
function _we58OpenLink() {
  const e = WE58.ctxAt && WE58.ctxAt.link,
    t = e && e.getAttribute("href");
  t && /^(https?:|mailto:)/i.test(t) && window.open(t, "_blank", "noopener");
}
function _we58AskAbout() {
  _weBack();
  try {
    weAiOpen();
  } catch (e) {}
}
function _we58Heading(e) {
  const t = we.data.styles || {},
    n = "Heading" + e;
  weSetStyle(t[n] ? n : e > 1 && t["Heading" + (e - 1)] ? "Heading" + (e - 1) : n);
}
document.addEventListener("contextmenu", function (e) {
  if (!we || !e.target.closest || !e.target.closest("#weDoc") || _wePhone()) return;
  if (e.target.closest(".we-locked, .we-lockp")) return;
  e.preventDefault();
  const t = window.getSelection();
  if (t.rangeCount && !t.isCollapsed) {
    t.getRangeAt(0).getBoundingClientRect();
    if (
      !Array.prototype.some.call(t.getRangeAt(0).getClientRects(), function (t) {
        return e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom;
      }) &&
      document.caretRangeFromPoint
    ) {
      const n = document.caretRangeFromPoint(e.clientX, e.clientY);
      n && (t.removeAllRanges(), t.addRange(n));
    }
  } else if (document.caretRangeFromPoint) {
    const n = document.caretRangeFromPoint(e.clientX, e.clientY);
    n && _weDoc().contains(n.startContainer) && (t.removeAllRanges(), t.addRange(n));
  }
  _we58CtxOpen(e.clientX, e.clientY, e.target);
});
const WE58_KEYS = [
    [
      "B",
      "Bold",
      function (e) {
        return "b" === e.key.toLowerCase() && !e.shiftKey && !e.altKey;
      },
      function () {
        weFormat("bold");
      },
    ],
    [
      "I",
      "Italic",
      function (e) {
        return "i" === e.key.toLowerCase() && !e.shiftKey && !e.altKey;
      },
      function () {
        weFormat("italic");
      },
    ],
    [
      "U",
      "Underline",
      function (e) {
        return "u" === e.key.toLowerCase() && !e.shiftKey && !e.altKey;
      },
      function () {
        weFormat("underline");
      },
    ],
    [
      "E",
      "Centre",
      function (e) {
        return "e" === e.key.toLowerCase() && !e.shiftKey && !e.altKey;
      },
      function () {
        weAlign("center");
      },
    ],
    [
      "L",
      "Align left",
      function (e) {
        return "l" === e.key.toLowerCase() && !e.shiftKey && !e.altKey;
      },
      function () {
        weAlign("left");
      },
    ],
    [
      "R",
      "Align right",
      function (e) {
        return "r" === e.key.toLowerCase() && !e.shiftKey && !e.altKey;
      },
      function () {
        weAlign("right");
      },
    ],
    [
      "J",
      "Justify",
      function (e) {
        return "j" === e.key.toLowerCase() && !e.shiftKey && !e.altKey;
      },
      function () {
        weAlign("justify");
      },
    ],
    [
      "1",
      "Single line spacing",
      function (e) {
        return "Digit1" === e.code && !e.shiftKey && !e.altKey;
      },
      function () {
        weSpacing(1);
      },
    ],
    [
      "5",
      "1.5 line spacing",
      function (e) {
        return "Digit5" === e.code && !e.shiftKey && !e.altKey;
      },
      function () {
        weSpacing(1.5);
      },
    ],
    [
      "2",
      "Double line spacing",
      function (e) {
        return "Digit2" === e.code && !e.shiftKey && !e.altKey;
      },
      function () {
        weSpacing(2);
      },
    ],
    [
      "Shift+>",
      "Bigger text",
      function (e) {
        return ">" === e.key || ("]" === e.key && !e.shiftKey);
      },
      function () {
        weGrow(1);
      },
    ],
    [
      "Shift+<",
      "Smaller text",
      function (e) {
        return "<" === e.key || ("[" === e.key && !e.shiftKey);
      },
      function () {
        weGrow(-1);
      },
    ],
    [
      "Alt+1",
      "Heading 1",
      function (e) {
        return e.altKey && "Digit1" === e.code;
      },
      function () {
        _we58Heading(1);
      },
    ],
    [
      "Alt+2",
      "Heading 2",
      function (e) {
        return e.altKey && "Digit2" === e.code;
      },
      function () {
        _we58Heading(2);
      },
    ],
    [
      "Alt+3",
      "Heading 3",
      function (e) {
        return e.altKey && "Digit3" === e.code;
      },
      function () {
        _we58Heading(3);
      },
    ],
    [
      "Shift+N",
      "Normal text",
      function (e) {
        return e.shiftKey && !e.altKey && "KeyN" === e.code;
      },
      function () {
        weSetStyle(we.data.default);
      },
    ],
    [
      "Shift+L",
      "Bullets",
      function (e) {
        return e.shiftKey && !e.altKey && "KeyL" === e.code;
      },
      function () {
        weList("bullet");
      },
    ],
    [
      "M",
      "Indent",
      function (e) {
        return !e.shiftKey && !e.altKey && "m" === e.key.toLowerCase();
      },
      function () {
        weIndentP(1);
      },
    ],
    [
      "Shift+M",
      "Less indent",
      function (e) {
        return e.shiftKey && !e.altKey && "KeyM" === e.code;
      },
      function () {
        weIndentP(-1);
      },
    ],
    [
      "Space",
      "Clear the formatting",
      function (e) {
        return !e.shiftKey && !e.altKey && "Space" === e.code;
      },
      function () {
        weClearFmt();
      },
    ],
    [
      "=",
      "Subscript",
      function (e) {
        return !e.altKey && "=" === e.key;
      },
      function () {
        weFormat("subscript");
      },
    ],
    [
      "Shift+=",
      "Superscript",
      function (e) {
        return !e.altKey && "+" === e.key;
      },
      function () {
        weFormat("superscript");
      },
    ],
    [
      "Enter",
      "Page break",
      function (e) {
        return !e.shiftKey && !e.altKey && "Enter" === e.key;
      },
      function () {
        wePageBreak();
      },
    ],
    [
      "F",
      "Find",
      function (e) {
        return !e.shiftKey && !e.altKey && "f" === e.key.toLowerCase();
      },
      function () {
        weFindOpen(!1);
      },
    ],
    [
      "H",
      "Replace",
      function (e) {
        return !e.shiftKey && !e.altKey && "h" === e.key.toLowerCase();
      },
      function () {
        weFindOpen(!0);
      },
    ],
    [
      "G",
      "Go to a page",
      function (e) {
        return !e.shiftKey && !e.altKey && "g" === e.key.toLowerCase();
      },
      function () {
        we58GoTo();
      },
    ],
    [
      "P",
      "Print",
      function (e) {
        return !e.shiftKey && !e.altKey && "p" === e.key.toLowerCase();
      },
      function () {
        wePrint();
      },
    ],
    [
      "/",
      "These keys",
      function (e) {
        return !e.altKey && "Slash" === e.code;
      },
      function () {
        we58Keys();
      },
    ],
  ],
  WE58_FKEYS = [
    [
      "Alt+=",
      "Equation",
      function (e) {
        return e.altKey && !e.shiftKey && !e.ctrlKey && !e.metaKey && "Equal" === e.code;
      },
      function () {
        wxEq();
      },
    ],
    [
      "Shift+F3",
      "Change case (lower, UPPER, Title)",
      function (e) {
        return e.shiftKey && "F3" === e.key;
      },
      function () {
        _we58CaseCycle();
      },
    ],
    [
      "F7",
      "Check the spelling",
      function (e) {
        return !e.shiftKey && "F7" === e.key;
      },
      function () {
        "function" == typeof weProofread && weProofread();
      },
    ],
    [
      "Alt+Shift+↑",
      "Move the paragraph up",
      function (e) {
        return e.altKey && e.shiftKey && "ArrowUp" === e.key;
      },
      function () {
        _we58MovePara(-1);
      },
    ],
    [
      "Alt+Shift+↓",
      "Move the paragraph down",
      function (e) {
        return e.altKey && e.shiftKey && "ArrowDown" === e.key;
      },
      function () {
        _we58MovePara(1);
      },
    ],
    [
      "Shift+F10",
      "The right-click menu",
      function (e) {
        return (e.shiftKey && "F10" === e.key) || "ContextMenu" === e.key;
      },
      function () {
        _we58CtxAtCaret();
      },
    ],
    [
      "F1",
      "These keys",
      function (e) {
        return !e.shiftKey && "F1" === e.key;
      },
      function () {
        we58Keys();
      },
    ],
  ];
function _we58CaseCycle() {
  _weBack();
  const e = window.getSelection();
  if (!e.rangeCount || e.isCollapsed) return void showToast("Select the words to change first.");
  const t = e.toString(),
    n = t === t.toLowerCase() ? "upper" : t === t.toUpperCase() ? "title" : "lower",
    o = e.getRangeAt(0),
    a = o.startContainer,
    i = o.startOffset,
    s = o.endContainer,
    r = 3 === s.nodeType ? s.nodeValue.length : 0;
  let l = o.endOffset;
  "function" == typeof weCase && weCase(n);
  try {
    3 === s.nodeType && (l = Math.max(0, Math.min(s.nodeValue.length, l + s.nodeValue.length - r)));
    const t = document.createRange();
    (t.setStart(a, Math.min(i, 3 === a.nodeType ? a.nodeValue.length : i)), t.setEnd(s, l), e.removeAllRanges(), e.addRange(t), _weKeep());
  } catch (e) {}
}
function _we58MovePara(e) {
  _weBack();
  const t = _weSelParas();
  if (!t.length) return;
  const n = t[0],
    o = t[t.length - 1];
  if (n.closest(".we-cell") !== o.closest(".we-cell")) return;
  const a = e < 0 ? n.previousElementSibling : o.nextElementSibling;
  a &&
    (a.classList.contains("we-p") || a.classList.contains("we-tbl")) &&
    !a.classList.contains("we-lockp") &&
    (_weSnap("move"),
    _weKeep(),
    e < 0 ? o.parentNode.insertBefore(a, o.nextSibling) : n.parentNode.insertBefore(a, n),
    _weBack(),
    _weRenumber(),
    _weChanged(),
    _wePagSoon());
}

function we58Keys() {
  _we58Modal("we58KeysBackdrop", "Keyboard shortcuts", function () {
    const e = _we58Mod();
    return (
      '<div class="we58-keys">' +
      WE58_KEYS.map(function (t) {
        return [e + "+" + t[0], t[1]];
      })
        .concat([
          [e + "+Z", "Undo"],
          [e + "+Y", "Redo"],
          [e + "+S", "Save a Word copy"],
          [e + "+K", "Link"],
          [e + "+C / X / V", "Copy, cut, paste"],
          [e + "+Shift+V", "Paste the text only"],
        ])
        .concat(
          WE58_FKEYS.map(function (e) {
            return [e[0], e[1]];
          }),
        )
        .concat(WE58.moreKeys || [])
        .map(function (e) {
          return '<div class="we58-krow"><span>' + _weEsc(e[1]) + "</span><kbd>" + _weEsc(e[0]) + "</kbd></div>";
        })
        .join("") +
      "</div>"
    );
  });
}
function _we58Modal(id, title, body, ok, okName) {
  let page = document.getElementById(id);
  if (!page) {
    page = document.createElement("div");
    page.id = id;
    page.className = "wx-page";
    page.innerHTML = '<div class="wx-pgi" role="dialog" aria-modal="true" aria-labelledby="' + id + 'T"><div class="wx-pgh"><button type="button" class="wx-rb wx-pgx" aria-label="Close">' + wxIc("x") + '</button><h2 id="' + id + 'T"></h2><button type="button" class="wx-bt wx-go we58-ok"></button></div><div class="wx-pgb"></div></div>';
    page.querySelector(".wx-pgx").addEventListener("click", function () {
      _we58ModalClose(id);
    });
    page.addEventListener("keydown", function (e) {
      if (e.key === "Escape") (e.stopPropagation(), _we58ModalClose(id));
      if (e.key === "Enter" && page.dataset.ok && e.target.tagName !== "TEXTAREA" && e.target.tagName !== "BUTTON") (e.preventDefault(), page.querySelector(".we58-ok").click());
    });
    document.getElementById("wordEd").appendChild(page);
  }
  _weKeep();
  page.querySelector("h2").textContent = title;
  const box = page.querySelector(".wx-pgb"), go = page.querySelector(".we58-ok");
  box.innerHTML = body();
  page.dataset.ok = ok ? "1" : "";
  go.hidden = !ok;
  go.textContent = okName || "Done";
  go.onclick = ok
    ? function () {
        if (ok(page) !== false) _we58ModalClose(id);
      }
    : null;
  page.style.display = "flex";
  box.scrollTop = 0;
  const first = _wePhone() ? null : box.querySelector("input, select, textarea, button") || (ok ? go : page.querySelector(".wx-pgx"));
  if (first)
    setTimeout(function () {
      first.focus();
      if (first.select) first.select();
    }, 30);
  return page;
}
function _we58ModalClose(e) {
  const t = document.getElementById(e);
  (t && (t.style.display = "none"), _weFocusDoc());
}

function we58GoTo() {
  if (!we) return;
  "print" !== we.view && weView("print");
  const e = we.pages || 1;
  _we58Modal(
    "we58GoBackdrop",
    "Go to a page",
    function () {
      return (
        '<label class="we58-field"><span>Page (1 to ' +
        e +
        ')</span><input type="number" id="we58GoIn" min="1" max="' +
        e +
        '" value="' +
        (Number(String(document.getElementById("wePageNo").textContent).replace(/^Page (\d+).*$/, "$1")) || 1) +
        '" inputmode="numeric"></label>'
      );
    },
    function () {
      const t = Math.max(1, Math.min(e, parseInt(document.getElementById("we58GoIn").value, 10) || 1)),
        n = document.querySelector('#weSheets .we-sheet[data-pg="' + t + '"]');
      if (n) {
        const e = document.getElementById("weScroll");
        for (let t = 0; t < 2; t++) e.scrollTop += (n.getBoundingClientRect().top - e.getBoundingClientRect().top - 12) / _vz();
        const t = Array.prototype.find.call(_weDoc().children, function (e) {
          return e.getBoundingClientRect().top >= n.getBoundingClientRect().top - 2;
        });
        t && t.classList.contains("we-p") && _weCaretAt(t, !0);
      }
      _wePageNo(t, e);
    },
    "Go",
  );
}
function _we58Words() {
  const e = document.getElementById("weWords");
  if (!e || !we) return;
  const t = window.getSelection(),
    n = we.words || 0;
  if (t.rangeCount && !t.isCollapsed && _weDoc().contains(t.getRangeAt(0).commonAncestorContainer)) {
    const o = (t.toString().replace(/​/g, "").trim().match(/\S+/g) || []).length;
    ((e.textContent = o.toLocaleString() + " of " + n.toLocaleString() + " word" + (1 === n ? "" : "s")), (e.dataset.sel = "1"));
  } else e.dataset.sel && (delete e.dataset.sel, (e.textContent = n.toLocaleString() + " word" + (1 === n ? "" : "s")));
}

function _we58Counts() {
  const e = (_weDoc().innerText || "").replace(/​/g, "");
  return {
    words: (e.trim().match(/\S+/g) || []).length,
    chars: e.replace(/\s/g, "").length,
    paras: Array.prototype.filter.call(_weDoc().querySelectorAll(".we-p"), function (e) {
      return e.textContent.replace(/[​\s]/g, "").length;
    }).length,
    tables: _weDoc().querySelectorAll(".we-tbl").length,
    pics: _weDoc().querySelectorAll(".we-pic").length,
  };
}

function _we58NewFrom(e) {
  (we58FileClose(),
    Promise.resolve("function" == typeof _weStoreNow ? _weStoreNow() : null).then(function () {
      weNew(e);
    }));
}

function _we58OpenKept(e) {
  (we58FileClose(),
    Promise.resolve("function" == typeof _weStoreNow ? _weStoreNow() : null).then(function () {
      w57Open(e);
    }));
}
window.addEventListener(
  "keydown",
  function (e) {
    if (!we) return;
    const t = document.getElementById("wordEd");
    if (!t || t.hidden || (t.classList.contains("we-phone") && !e.ctrlKey && !e.metaKey)) return;
    if ("Escape" === e.key && WE58.painter) return void _we58PainterOff();
    if ("Escape" === e.key && !document.getElementById("wxPop").hidden) {
      (e.preventDefault(), e.stopPropagation());
      const t = document.activeElement && document.activeElement.closest && document.activeElement.closest(".wx-pop");
      return (wxShut(), void (t && _weFocusDoc()));
    }
    const n = e.target.closest && e.target.closest("#weDoc");
    if (!(e.target.closest && e.target.closest("#wordEd")) || document.querySelector("#wordEd .wx-page[style*='flex']")) return;
    if (e.getModifierState && e.getModifierState("AltGraph") && 1 === e.key.length && !/^[a-z0-9]$/i.test(e.key)) return;
    const o = e.ctrlKey || e.metaKey;
    if (o && e.shiftKey && "KeyV" === e.code) return void (WE58.textOnly = !0);
    const a = o ? WE58_KEYS : WE58_FKEYS;
    for (let t = 0; t < a.length; t++) {
      const o = a[t];
      if (o[2] && o[2](e)) {
        if (!n && !/^(F|H|G|P|\/|F1)$/.test(o[0])) return;
        return (e.preventDefault(), e.stopPropagation(), n || _weBack(), void o[3]());
      }
    }
  },
  !0,
);

const WE58_RUNKEYS = ["ins", "del", "fd", "o", "b", "i", "u", "s", "c", "h", "va", "f", "z", "hl", "sc", "caps", "ds", "uk", "sp"],
  WE58_UK = { double: "Double", thick: "Thick", dotted: "Dotted", dash: "Dashed", wave: "Wavy", words: "Words only" };
_weFmt = (function (e) {
  return function (t, n) {
    const o = e.apply(this, arguments);
    ((o.sc = null), (o.caps = null), (o.ds = null), (o.uk = null), (o.sp = null));
    const a = {};
    for (let e = t.parentNode; e && e !== n; e = e.parentNode) {
      if (1 !== e.nodeType || !e.dataset) continue;
      const t = e.dataset;
      (a.sc || null == t.sc || ((o.sc = "1" === t.sc), (a.sc = 1)),
        a.caps || null == t.caps || ((o.caps = "1" === t.caps), (a.caps = 1)),
        a.ds || null == t.ds || ((o.ds = "1" === t.ds), (a.ds = 1)),
        a.uk || null == t.uk || ((o.uk = WE58_UK[t.uk] || "single" === t.uk ? t.uk : null), (a.uk = 1)),
        a.sp || null == t.sp || ((o.sp = Number(t.sp) || 0), (a.sp = 1)));
    }
    return (o.uk && "single" !== o.uk && (o.u = !0), _wxMarksOf(t, n, o));
  };
})(_weFmt);
function _weP(e) {
  const t = e.dataset,
    n = {
      style: t.style || we.data.default,
      align: t.align || null,
      list: t.list ? { kind: t.list, level: parseInt(t.level, 10) || 0, num: t.num || null } : null,
      runs: [],
    };
  (t.ls && (n.ls = Number(t.ls)),
    t.pb && (n.pb = !0),
    null != t.ind && "" !== t.ind && (n.ind = Number(t.ind)),
    null != t.first && "" !== t.first && (n.first = Number(t.first)),
    ["sb", "sa", "lx", "ll", "ri"].forEach(function (e) {
      null != t[e] && "" !== t[e] && (n[e] = Number(t[e]));
    }),
    (n.kn = t.kn58 ? "1" === t.kn58 : !!t.kn),
    (n.kl = t.kl58 ? "1" === t.kl58 : !!t.kl),
    (n.pbb = t.pbb58 ? "1" === t.pbb58 : !(!t.pbb && !t.pb)),
    (n.wc = !t.wc || "1" === t.wc),
    (n.cs = "1" === t.cs),
    null != t.bdr && (n.bdr = t.bdr),
    null != t.shd && (n.shd = t.shd));
  const o = n.runs,
    ends = _wxEnds(),
    a = function (e, t) {
      const n = o[o.length - 1];
      (["sc", "caps", "ds", "uk", "sp"].forEach(function (e) {
        null == t[e] && delete t[e];
      }),
        n &&
        null != n.x &&
        WE58_RUNKEYS.every(function (e) {
          return n[e] === t[e];
        })
          ? (n.x += e)
          : o.push(Object.assign({ x: e }, t)));
    },
    i = function (t) {
      for (let n = t.firstChild; n; n = n.nextSibling)
        if (3 === n.nodeType) {
          const t = n.nodeValue.replace(/\u200b/g, "");
          t && a(t, _weFmt(n, e));
        } else if (1 === n.nodeType)
          if (n.classList.contains("we-atom")) {
            const at = o.length;
            if (n.dataset.a && !n.dataset.c58chg) o.push(null != n.dataset.alt58 ? { a: n.dataset.a, alt: n.dataset.alt58 } : { a: n.dataset.a });
            else if (n.dataset.seq) o.push({ seq: n.dataset.seq, x: n.textContent });
            else if (n.dataset.pic)
              o.push(
                null != n.dataset.alt58
                  ? { pic: n.dataset.pic, w: Number(n.dataset.w) || 300, alt: n.dataset.alt58 }
                  : { pic: n.dataset.pic, w: Number(n.dataset.w) || 300 },
              );
            else if (_we58AtomPlan) {
              const e = _we58AtomPlan(n);
              e && o.push(e);
            }
            o.length > at && _wxMarksOf(n, e, o[at]);
          } else if (n.classList.contains("we-gap")) continue;
          else if (ends.has(n)) {
            const x = ends.get(n);
            (x.s.forEach((id) => o.push({ cs: id })), i(n), x.e.forEach((id) => o.push({ ce: id })));
          } else "BR" === n.tagName ? (n.nextSibling || n.parentNode !== e) && a("\n", _weFmt(n, e)) : i(n);
    };
  i(e);
  const s = o[o.length - 1];
  return (s && s.x && /\n$/.test(s.x) && !e.lastChild.nextSibling && "BR" === e.lastChild.nodeName && (s.x = s.x.replace(/\n$/, "")), _wxPlanOut(n, t));
}
let _we58AtomPlan = null;
function _we58Sp0(e) {
  return (e.dataset.sp0 || "").split(",").map(Number);
}
function _we58Look(e) {
  if (!e || !e.classList || !e.classList.contains("we-p")) return;
  const t = e.dataset,
    n = e.style,
    o = t.sp0 ? _we58Sp0(e) : null,
    a = t.ind0 ? t.ind0.split(",").map(Number) : null,
    i = null != t.sb ? Number(t.sb) : o ? o[0] : null,
    s = null != t.sa ? Number(t.sa) : o ? o[1] : null;
  ((n.marginTop = null != i ? _wePx(i) : ""), (n.marginBottom = null != s ? _wePx(s) : ""));
  let r = "";
  (t.lx
    ? (r = _wePx(t.lx))
    : t.ll
      ? (r = "max(" + _wePx(t.ll) + ", 1.17em)")
      : t.ls
        ? (r = Math.max(1, 1.17 * Number(t.ls)).toFixed(3))
        : o && o[2] && (r = o[2] > 0 ? Math.max(1, 1.17 * o[2]).toFixed(3) : "atLeast" === t.lr0 ? "max(" + _wePx(-o[2]) + ", 1.17em)" : _wePx(-o[2])),
    r ? n.setProperty("line-height", r, "important") : n.removeProperty("line-height"));
  const l = (null != t.bdr ? t.bdr : t.bdr0 || "").split(" "),
    c = function (e) {
      return l.indexOf(e) >= 0;
    },
    u = "calc(var(--wk) * 1px) solid #000",
    d = null != t.shd ? t.shd : t.shd0 || "",
    w = "" !== l.join("") || /^[0-9A-F]{6}$/i.test(d),
    p = _weStyleOf(t.style);
  if (!t.list) {
    let e = null != t.ind && "" !== t.ind ? Number(t.ind) : a ? a[0] : null;
    const o = null != t.first && "" !== t.first ? Number(t.first) : a ? a[1] : null;
    (w
      ? ((e = null != e ? e : p.left || 0), (n.marginLeft = _wePx(Math.max(0, e))), (n.paddingLeft = _wePx(c("l") ? 4 : 0)))
      : ((n.marginLeft = ""), (n.paddingLeft = null != e ? _wePx(Math.max(0, e)) : "")),
      (n.textIndent = null != o ? _wePx(o) : ""));
  }
  let h = null != t.ri && "" !== t.ri ? Number(t.ri) : t.ri0 ? Number(t.ri0) : null;
  (w
    ? ((h = null != h ? h : p.right || 0), (n.marginRight = _wePx(Math.max(0, h))), (n.paddingRight = _wePx(c("r") ? 4 : 0)))
    : ((n.marginRight = ""), (n.paddingRight = null != h ? _wePx(Math.max(0, h)) : "")),
    (n.borderTop = c("t") ? u : ""),
    (n.borderBottom = c("b") ? u : ""),
    (n.borderLeft = c("l") ? u : ""),
    (n.borderRight = c("r") ? u : ""),
    (n.paddingTop = c("t") ? _wePx(1) : ""),
    (n.paddingBottom = c("b") ? _wePx(1) : ""),
    (n.backgroundColor = /^[0-9A-F]{6}$/i.test(d) ? "#" + d : ""));
}
function _we58LookAll(e) {
  (e || _weDoc()).querySelectorAll(".we-p").forEach(_we58Look);
}
function _we58Unit() {
  return _we57Letter() ? { n: "in", pt: 72, dp: 2 } : { n: "cm", pt: 72 / 2.54, dp: 2 };
}
function _we58Fix(e, t) {
  return String(Math.round(e * Math.pow(10, t)) / Math.pow(10, t));
}
function _we58Sel(e, t, n, o) {
  return (
    '<label class="we58-field"><span>' +
    o +
    '</span><select id="' +
    e +
    '">' +
    t
      .map(function (e) {
        return '<option value="' + _weEsc(e[0]) + '"' + (String(e[0]) === String(n) ? " selected" : "") + ">" + _weEsc(e[1]) + "</option>";
      })
      .join("") +
    "</select></label>"
  );
}
function _we58In(e, t, n, o) {
  return (
    '<label class="we58-field"><span>' +
    t +
    '</span><input id="' +
    e +
    '" value="' +
    _weEsc(null == n ? "" : String(n)) +
    '" ' +
    (o || 'type="number"') +
    "></label>"
  );
}
function _we58Chk(e, t, n) {
  return '<label class="we58-check"><input type="checkbox" id="' + e + '"' + (n ? " checked" : "") + "><span>" + t + "</span></label>";
}
function _we58V(e) {
  const t = document.getElementById(e);
  return t ? ("checkbox" === t.type ? t.checked : t.value) : null;
}
function _we58Here() {
  const e = document.activeElement;
  let t = null,
    n = "";
  if (!e || e === document.body || e === _weDoc() || _weDoc().contains(e)) {
    _weBack();
    const e = window.getSelection();
    e.rangeCount && ((t = e.getRangeAt(0)), (n = e.toString()));
  } else _weKeptSel && ((t = _weKeptSel), (n = t.toString()));
  if (!t || !_weDoc().contains(t.commonAncestorContainer)) return null;
  const o = _weParaOf(t.startContainer);
  if (!o || o.classList.contains("we-lockp")) return null;
  let a = t.startContainer;
  if (3 !== a.nodeType || !a.nodeValue.replace(/\u200b/g, "")) {
    const e = document.createTreeWalker(o, NodeFilter.SHOW_TEXT, null);
    let n,
      i = null;
    for (a = null; (n = e.nextNode());)
      if (n.nodeValue.replace(/\u200b/g, "") && ((i = i || n), t.intersectsNode(n))) {
        a = n;
        break;
      }
    a = a || i;
  }
  return { p: o, r: t, st: _weStyleOf(o.dataset.style), f: a ? _weFmt(a, o) : {}, sel: !t.collapsed, text: n };
}
function we58FontDlg() {
  if (!we) return;
  const e = _we58Here();
  if (!e) return void showToast("Put the cursor in the words first.");
  const t = e.f,
    n = e.st,
    o = {
      font: t.f || n.f || "",
      size: t.z || n.sz || 11,
      style: (null != t.b ? t.b : n.b) ? ((null != t.i ? t.i : n.i) ? "bi" : "b") : (null != t.i ? t.i : n.i) ? "i" : "r",
      color: t.c || "",
      u: (null != t.u ? t.u : n.u) ? t.uk || "single" : "",
      s: !!t.s && !t.ds,
      ds: !!t.ds,
      sup: "sup" === t.va,
      sub: "sub" === t.va,
      sc: null != t.sc ? t.sc : !!n.sc,
      caps: null != t.caps ? t.caps : !!n.caps,
      sp: t.sp || 0,
    };
  WE58.fontCur = o;
  const a = _we58DocFonts().concat(
      WE58_FONTS.filter(function (e) {
        return _we58DocFonts().indexOf(e) < 0;
      }),
    ),
    i = [["", "Automatic"]].concat(
      WE_COLORS.map(function (e) {
        return [e[0].slice(1).toUpperCase(), e[1]];
      }),
    );
  o.color &&
    !i.some(function (e) {
      return e[0] === o.color;
    }) &&
    i.push([o.color, "#" + o.color]);
  const s = o.sp > 0 ? "x" : o.sp < 0 ? "c" : "";
  _we58Modal(
    "we58FontBackdrop",
    "Font",
    function () {
      return (
        '<div class="we58-form"><label class="we58-field"><span>Font</span><input id="we58FdFont" list="we58FdFonts" value="' +
        _weEsc(o.font) +
        '" autocomplete="off" spellcheck="false"><datalist id="we58FdFonts">' +
        a
          .map(function (e) {
            return '<option value="' + _weEsc(e) + '">';
          })
          .join("") +
        "</datalist></label>" +
        _we58Sel(
          "we58FdStyle",
          [
            ["r", "Regular"],
            ["i", "Italic"],
            ["b", "Bold"],
            ["bi", "Bold italic"],
          ],
          o.style,
          "Style",
        ) +
        _we58In("we58FdSize", "Size", o.size, 'type="number" min="1" max="400" step="0.5" inputmode="decimal"') +
        _we58Sel("we58FdColor", i, o.color, "Colour") +
        _we58Sel(
          "we58FdU",
          [
            ["", "None"],
            ["single", "Single"],
          ].concat(
            Object.keys(WE58_UK).map(function (e) {
              return [e, WE58_UK[e]];
            }),
          ),
          o.u,
          "Underline",
        ) +
        '<div class="we58-span2"><span class="we58-legend">Effects</span><div class="we58-checks">' +
        _we58Chk("we58FdS", "Strike-out", o.s) +
        _we58Chk("we58FdDs", "Double strike-out", o.ds) +
        _we58Chk("we58FdSup", "Superscript", o.sup) +
        _we58Chk("we58FdSub", "Subscript", o.sub) +
        _we58Chk("we58FdSc", "Small capitals", o.sc) +
        _we58Chk("we58FdCaps", "All capitals", o.caps) +
        "</div></div>" +
        _we58Sel(
          "we58FdSpK",
          [
            ["", "Normal"],
            ["x", "Expanded"],
            ["c", "Condensed"],
          ],
          s,
          "Spacing between letters",
        ) +
        _we58In("we58FdSpV", "By (points)", o.sp ? Math.abs(o.sp) : 1, 'type="number" min="0.1" max="20" step="0.1" inputmode="decimal"') +
        '<div class="we58-span2"><span class="we58-legend">Preview</span><div class="we58-prev" id="we58FdPrev" aria-live="polite"></div></div></div>'
      );
    },
    _we58FontApply,
    "OK",
  );
  const r = document.getElementById("we58FontBackdrop");
  ([
    ["we58FdS", "we58FdDs"],
    ["we58FdSup", "we58FdSub"],
    ["we58FdSc", "we58FdCaps"],
  ].forEach(function (e) {
    [0, 1].forEach(function (t) {
      document.getElementById(e[t]).addEventListener("change", function () {
        (this.checked && (document.getElementById(e[1 - t]).checked = !1), _we58FontPrev());
      });
    });
  }),
    r.querySelectorAll("input, select").forEach(function (e) {
      (e.addEventListener("input", _we58FontPrev), e.addEventListener("change", _we58FontPrev));
    }),
    _we58FontPrev());
}
function _we58FontRead() {
  const e = _we58V("we58FdSpK"),
    t = Math.max(0.1, Math.min(20, Number(_we58V("we58FdSpV")) || 1));
  return {
    font: String(_we58V("we58FdFont") || "").trim(),
    size: Number(String(_we58V("we58FdSize")).replace(",", ".")),
    style: _we58V("we58FdStyle"),
    color: _we58V("we58FdColor"),
    u: _we58V("we58FdU"),
    s: _we58V("we58FdS"),
    ds: _we58V("we58FdDs"),
    sup: _we58V("we58FdSup"),
    sub: _we58V("we58FdSub"),
    sc: _we58V("we58FdSc"),
    caps: _we58V("we58FdCaps"),
    sp: "x" === e ? t : "c" === e ? -t : 0,
  };
}
function _we58FontPrev() {
  const e = document.getElementById("we58FdPrev");
  if (!e) return;
  const t = _we58FontRead(),
    n = WE58.fontCur || {},
    o = (window.getSelection().toString() || "").replace(/\s+/g, " ").trim().slice(0, 48) || t.font || "AaBbCcYyZz",
    a = [];
  (t.u && a.push("underline"),
    (t.s || t.ds) && a.push("line-through"),
    (e.textContent = o),
    (e.style.cssText =
      "font-family:" +
      (_weFont(t.font) || "inherit") +
      ";font-size:" +
      (4 * Math.max(10, Math.min(36, t.size || n.size || 11))) / 3 +
      "px;font-weight:" +
      (/b/.test(t.style) ? 700 : 400) +
      ";font-style:" +
      (/i/.test(t.style) ? "italic" : "normal") +
      ";color:" +
      (t.color ? "#" + t.color : "#000") +
      ";text-decoration-line:" +
      (a.join(" ") || "none") +
      ";text-decoration-style:" +
      ((t.ds && !t.u) || "double" === t.u ? "double" : "dotted" === t.u ? "dotted" : "dash" === t.u ? "dashed" : "wave" === t.u ? "wavy" : "solid") +
      ("thick" === t.u ? ";text-decoration-thickness:.15em" : "") +
      ";font-variant:" +
      (t.sc ? "small-caps" : "normal") +
      ";text-transform:" +
      (t.caps ? "uppercase" : "none") +
      ";letter-spacing:" +
      (4 * t.sp) / 3 +
      "px;vertical-align:" +
      (t.sup ? "super" : t.sub ? "sub" : "baseline")));
}
function _we58FontApply() {
  const e = _we58FontRead(),
    t = WE58.fontCur || {};
  if (e.font && e.font !== t.font && !/^[\w .\-]{1,60}$/.test(e.font)) return (showToast("That isn't a font's name."), !1);
  if (e.size !== t.size && !(e.size >= 1 && e.size <= 400)) return (showToast("Choose a size from 1 to 400."), !1);
  (_weBack(), _weSnap("format"));
  const n = function (e) {
      _weBack();
      try {
        e();
      } catch (e) {}
      _weKeep();
    },
    o = function (e, t) {
      n(function () {
        let n = !1;
        try {
          n = document.queryCommandState(e);
        } catch (e) {}
        if (t && !n) document.execCommand(e, !1, null);
        else if (!t && n) document.execCommand(e, !1, null);
        else if (!t) {
          document.execCommand(e, !1, null);
          try {
            document.queryCommandState(e) && document.execCommand(e, !1, null);
          } catch (e) {}
        }
      });
    };
  try {
    document.execCommand("styleWithCSS", !1, !1);
  } catch (e) {}
  (e.font &&
    e.font !== t.font &&
    n(function () {
      _weWrapSel("f", e.font, { fontFamily: _weFont(e.font) });
    }),
    e.size !== t.size &&
      n(function () {
        _weWrapSel("z", String(Math.round(2 * e.size) / 2), { fontSize: _wePx(Math.round(2 * e.size) / 2) });
      }),
    e.style !== t.style && (o("bold", /b/.test(e.style)), o("italic", /i/.test(e.style))),
    e.color !== t.color &&
      n(function () {
        e.color ? document.execCommand("foreColor", !1, "#" + e.color) : _weWrapSel("c", "auto", { color: "" });
      }),
    e.u !== t.u &&
      (e.u && "single" !== e.u
        ? (o("underline", !1),
          n(function () {
            _weWrapSel("uk", e.u, {});
          }))
        : (n(function () {
            _weWrapSel("uk", e.u ? "single" : "", {});
          }),
          o("underline", !!e.u))),
    (e.s === t.s && e.ds === t.ds) ||
      (o("strikeThrough", !1),
      e.s && o("strikeThrough", !0),
      n(function () {
        _weWrapSel("ds", e.ds ? "1" : "0", {});
      })),
    (e.sup === t.sup && e.sub === t.sub) || (o("superscript", !1), o("subscript", !1), e.sup ? o("superscript", !0) : e.sub && o("subscript", !0)),
    e.sc !== t.sc &&
      n(function () {
        _weWrapSel("sc", e.sc ? "1" : "0", {});
      }),
    e.caps !== t.caps &&
      n(function () {
        _weWrapSel("caps", e.caps ? "1" : "0", {});
      }),
    e.sp !== t.sp &&
      n(function () {
        _weWrapSel("sp", String(e.sp), { letterSpacing: e.sp ? _wePx(e.sp) : "normal" });
      }),
    _weNormalize(),
    _weChanged(),
    _weToolState(),
    _wePagSoon());
}
function we58ParaDlg(e) {
  if (!we) return;
  const t = _we58Here();
  if (!t) return void showToast("Put the cursor in a paragraph first.");
  const n = t.p,
    o = n.dataset,
    a = t.st,
    i = o.sp0 ? _we58Sp0(n) : null,
    s = o.ind0 ? o.ind0.split(",").map(Number) : null,
    r = _we58Unit(),
    l = null != o.sb ? Number(o.sb) : i ? i[0] : a.before || 0,
    c = null != o.sa ? Number(o.sa) : i ? i[1] : a.after || 0;
  let u = "m",
    d = 1.15;
  if (o.lx) ((u = "x"), (d = Number(o.lx)));
  else if (o.ll) ((u = "l"), (d = Number(o.ll)));
  else {
    const e = o.ls ? Number(o.ls) : i && i[2] ? i[2] : a.line;
    e < 0
      ? ((u = "atLeast" === o.lr0 ? "l" : "x"), (d = -e))
      : ((d = e || 1), (u = Math.abs(d - 1) < 0.01 ? "1" : Math.abs(d - 1.5) < 0.01 ? "1.5" : Math.abs(d - 2) < 0.01 ? "2" : "m"));
  }
  const w = null != o.ind && "" !== o.ind ? Number(o.ind) : s ? s[0] : a.left || 0,
    p = null != o.first && "" !== o.first ? Number(o.first) : s ? s[1] : a.first || 0,
    h = null != o.ri && "" !== o.ri ? Number(o.ri) : o.ri0 ? Number(o.ri0) : a.right || 0,
    f = {
      align: o.align || a.align || "left",
      left: w,
      right: h,
      special: p > 0 ? "f" : p < 0 ? "h" : "",
      by: Math.abs(p),
      before: l,
      after: c,
      rule: u,
      at: d,
      cs: "1" === o.cs,
      wc: !o.wc || "1" === o.wc,
      kn: o.kn58 ? "1" === o.kn58 : !!o.kn,
      kl: o.kl58 ? "1" === o.kl58 : !!o.kl,
      pbb: o.pbb58 ? "1" === o.pbb58 : !(!o.pbb && !o.pb),
    };
  WE58.paraCur = f;
  const m = function (e) {
      return _we58Fix(e / r.pt, r.dp);
    },
    g = !!o.list;
  _we58Modal(
    "we58ParaBackdrop",
    "Paragraph",
    function () {
      return (
        '<div class="we58-form">' +
        _we58Sel(
          "we58PdAlign",
          [
            ["left", "Left"],
            ["center", "Centred"],
            ["right", "Right"],
            ["justify", "Justified"],
          ],
          f.align,
          "Alignment",
        ) +
        '<span class="we58-gap"></span><div class="we58-span2"><span class="we58-legend">Indentation' +
        (g ? " (a list's indents follow its level)" : "") +
        "</span></div>" +
        _we58In("we58PdLeft", "Left (" + r.n + ")", m(f.left), 'type="number" min="0" max="25" step="0.1" inputmode="decimal"' + (g ? " disabled" : "")) +
        _we58In("we58PdRight", "Right (" + r.n + ")", m(f.right), 'type="number" min="0" max="25" step="0.1" inputmode="decimal"' + (g ? " disabled" : "")) +
        _we58Sel(
          "we58PdSpecial",
          [
            ["", "None"],
            ["f", "First line"],
            ["h", "Hanging"],
          ],
          f.special,
          "Special",
        ) +
        _we58In("we58PdBy", "By (" + r.n + ")", m(f.by || 36), 'type="number" min="0" max="25" step="0.1" inputmode="decimal"') +
        '<div class="we58-span2"><span class="we58-legend">Spacing</span></div>' +
        _we58In("we58PdBefore", "Before (points)", _we58Fix(f.before, 1), 'type="number" min="0" max="1584" step="1" inputmode="decimal"') +
        _we58In("we58PdAfter", "After (points)", _we58Fix(f.after, 1), 'type="number" min="0" max="1584" step="1" inputmode="decimal"') +
        _we58Sel(
          "we58PdRule",
          [
            ["1", "Single"],
            ["1.5", "1.5 lines"],
            ["2", "Double"],
            ["l", "At least"],
            ["x", "Exactly"],
            ["m", "Multiple"],
          ],
          f.rule,
          "Line spacing",
        ) +
        _we58In("we58PdAt", "At", _we58Fix(f.at, 2), 'type="number" min="0.5" max="1584" step="0.01" inputmode="decimal"') +
        '<div class="we58-span2">' +
        _we58Chk("we58PdCs", "Don't add space between paragraphs of the same style", f.cs) +
        '</div><div class="we58-span2"><span class="we58-legend">Lines and pages</span><div class="we58-checks">' +
        _we58Chk("we58PdWc", "Widow and orphan control", f.wc) +
        _we58Chk("we58PdKn", "Keep with next", f.kn) +
        _we58Chk("we58PdKl", "Keep lines together", f.kl) +
        _we58Chk("we58PdPbb", "Page break before", f.pbb) +
        '</div></div><div class="we58-span2"><span class="we58-legend">Preview</span><div class="we58-pprev" id="we58PdPrev" aria-hidden="true"></div></div></div>'
      );
    },
    _we58ParaApply,
    "OK",
  );
  const b = document.getElementById("we58ParaBackdrop"),
    y = function () {
      const e = _we58V("we58PdRule"),
        t = document.getElementById("we58PdAt");
      ((t.disabled = /^(1|1\.5|2)$/.test(e)),
        t.disabled ? (t.value = e) : this && "we58PdRule" === this.id && (t.value = "m" === e ? "1.15" : "12"),
        (t.previousElementSibling.textContent = "l" === e || "x" === e ? "At (points)" : "At (lines)"),
        (document.getElementById("we58PdBy").disabled = !_we58V("we58PdSpecial")),
        _we58ParaPrev());
    };
  (b.querySelectorAll("input, select").forEach(function (e) {
    (e.addEventListener("input", y), e.addEventListener("change", y));
  }),
    y(),
    "breaks" === e &&
      setTimeout(function () {
        const e = document.getElementById("we58PdKn");
        e && e.focus();
      }, 60));
}
function _we58ParaRead() {
  const e = _we58Unit(),
    t = function (e, t, n, o) {
      const a = Number(String(_we58V(e) || "").replace(",", "."));
      return isFinite(a) && a >= t && a <= n ? a : o;
    },
    n = _we58V("we58PdRule");
  return {
    align: _we58V("we58PdAlign"),
    left: Math.round(t("we58PdLeft", 0, 60, 0) * e.pt * 10) / 10,
    right: Math.round(t("we58PdRight", 0, 60, 0) * e.pt * 10) / 10,
    special: _we58V("we58PdSpecial"),
    by: Math.round(t("we58PdBy", 0, 60, 0) * e.pt * 10) / 10,
    before: t("we58PdBefore", 0, 1584, null),
    after: t("we58PdAfter", 0, 1584, null),
    rule: n,
    at: "1" === n ? 1 : "1.5" === n ? 1.5 : "2" === n ? 2 : t("we58PdAt", "m" === n ? 0.5 : 1, "m" === n ? 5 : 1584, null),
    cs: _we58V("we58PdCs"),
    wc: _we58V("we58PdWc"),
    kn: _we58V("we58PdKn"),
    kl: _we58V("we58PdKl"),
    pbb: _we58V("we58PdPbb"),
  };
}
function _we58ParaPrev() {
  const e = document.getElementById("we58PdPrev");
  if (!e) return;
  const t = _we58ParaRead(),
    n = 0.5,
    o = function (e) {
      return '<i style="width:' + e + '%"></i>';
    },
    a = "x" === t.rule || "l" === t.rule ? Math.max(3, (t.at || 12) * n - 3) : Math.max(2, 6 * (t.at || 1) - 3);
  let i = "";
  for (let e = 0; e < 4; e++) {
    const o = (0 === e && "f" === t.special) || (e > 0 && "h" === t.special) ? t.by * n : 0,
      s = 3 === e;
    i +=
      '<i class="on" style="width:' +
      (s ? "55%" : "calc(100% - " + o + "px)") +
      ";" +
      (s && "center" === t.align ? "margin-left:auto;margin-right:auto;" : s && "right" === t.align ? "margin-left:auto;" : "margin-left:" + o + "px;") +
      "margin-bottom:" +
      (s ? 0 : a) +
      'px"></i>';
  }
  e.innerHTML =
    '<div class="we58-pp-page">' +
    o(92) +
    o(88) +
    o(90) +
    '<div class="we58-pp-par" style="margin:' +
    Math.min(40, (t.before || 0) * n) +
    "px " +
    t.right * n +
    "px " +
    Math.min(40, (t.after || 0) * n) +
    "px " +
    t.left * n +
    'px">' +
    i +
    "</div>" +
    o(90) +
    o(86) +
    o(70) +
    "</div>";
}
function _we58ParaApply() {
  const e = _we58ParaRead(),
    t = WE58.paraCur || {};
  if (null == e.before || null == e.after) return (showToast("Space before and after: from 0 to 1,584 points."), !1);
  if (null == e.at) return (showToast("m" === e.rule ? "Multiple: from 0.5 to 5 lines." : "At: from 1 to 1,584 points."), !1);
  _weBack();
  const n = _weSelParas().filter(function (e) {
    return !e.classList.contains("we-lockp");
  });
  n.length &&
    (_weSnap("format"),
    n.forEach(function (n) {
      const o = n.dataset;
      if ((e.align !== t.align && ("left" === e.align ? delete o.align : (o.align = e.align)), !o.list)) {
        e.left !== t.left && (o.ind = String(e.left));
        const n = "f" === e.special ? e.by : "h" === e.special ? -e.by : 0;
        (n !== ("f" === t.special ? t.by : "h" === t.special ? -t.by : 0) && (o.first = String(n)), e.right !== t.right && (o.ri = String(e.right)));
      }
      (e.before !== t.before && (o.sb = String(e.before)),
        e.after !== t.after && (o.sa = String(e.after)),
        (e.rule === t.rule && e.at === t.at) ||
          (delete o.ls, delete o.lx, delete o.ll, "x" === e.rule ? (o.lx = String(e.at)) : "l" === e.rule ? (o.ll = String(e.at)) : (o.ls = String(e.at))),
        e.cs !== t.cs && (o.cs = e.cs ? "1" : "0"),
        e.wc !== t.wc && (o.wc = e.wc ? "1" : "0"),
        e.kn !== t.kn && ((o.kn58 = e.kn ? "1" : "0"), e.kn ? (o.kn = "1") : delete o.kn),
        e.kl !== t.kl && ((o.kl58 = e.kl ? "1" : "0"), e.kl ? (o.kl = "1") : delete o.kl),
        e.pbb !== t.pbb && ((o.pbb58 = e.pbb ? "1" : "0"), e.pbb ? (o.pbb = "1") : (delete o.pbb, delete o.pb)),
        _we58Look(n));
    }),
    _weChanged(),
    _weToolState(),
    _wePagSoon());
}
_weRunHtml = (function (e) {
  return function (t) {
    const n = e.apply(this, arguments);
    if (t.a) return n;
    let o = "";
    (null != t.sc && (o += ' data-sc="' + (t.sc ? 1 : 0) + '"'),
      t.caps && (o += ' data-caps="1"'),
      null != t.ds && (o += ' data-ds="' + (t.ds ? 1 : 0) + '"'),
      t.uk && WE58_UK[t.uk] && (o += ' data-uk="' + t.uk + '"'),
      t.sp && (o += ' data-sp="' + Number(t.sp) + '"'));
    const a = n.indexOf('<span data-o="');
    if (!o || a < 0) return n;
    const i = n.indexOf(">", a);
    let s = "<span" + o + n.slice(a + 5, i);
    return (
      t.sp &&
        (s = / style="/.test(s) ? s.replace(' style="', ' style="letter-spacing:' + _wePx(t.sp) + ";") : s + ' style="letter-spacing:' + _wePx(t.sp) + '"'),
      n.slice(0, a) + s + n.slice(i)
    );
  };
})(_weRunHtml);
_weBlockHtml = (function (e) {
  return function (t) {
    const n = e.apply(this, arguments);
    if (!t || "table" === t.t || "toc" === t.t || "locked" === t.t || 0 !== n.indexOf("<p ")) return n;
    const o = [];
    return (
      t.sp &&
        o.push(
          'data-sp0="' +
            t.sp
              .map(function (e) {
                return Number(e) || 0;
              })
              .join(",") +
            '"',
        ),
      t.lr && o.push('data-lr0="' + ("atLeast" === t.lr ? "atLeast" : "exact") + '"'),
      t.ind &&
        o.push(
          'data-ind0="' +
            t.ind
              .map(function (e) {
                return Number(e) || 0;
              })
              .join(",") +
            '"',
        ),
      t.ri && o.push('data-ri0="' + Number(t.ri) + '"'),
      t.bdr && o.push('data-bdr0="' + String(t.bdr).replace(/[^tlbr ]/g, "") + '"'),
      t.shd && /^[0-9A-F]{6}$/i.test(t.shd) && o.push('data-shd0="' + t.shd.toUpperCase() + '"'),
      !1 === t.wc && o.push('data-wc="0"'),
      t.cs && o.push('data-cs="1"'),
      o.length ? "<p " + o.join(" ") + " " + n.slice(3) : n
    );
  };
})(_weBlockHtml);
_weRender = (function (e) {
  return function () {
    const t = e.apply(this, arguments);
    try {
      _we58LookAll();
    } catch (e) {}
    return t;
  };
})(_weRender);
weSetStyle = (function (e) {
  return function () {
    const t = we ? (_weBack(), _weSelParas()) : [],
      n = e.apply(this, arguments);
    return (t.forEach(_we58Look), n);
  };
})(weSetStyle);
weSpacing = (function (e) {
  return function () {
    const t = we ? (_weBack(), _weSelParas()) : [];
    t.forEach(function (e) {
      (delete e.dataset.lx, delete e.dataset.ll);
    });
    const n = e.apply(this, arguments);
    return (t.forEach(_we58Look), n);
  };
})(weSpacing);
weIndentP = (function (e) {
  return function () {
    const t = e.apply(this, arguments);
    try {
      (_weBack(),
        _weSelParas().forEach(function (e) {
          (null == e.dataset.ind || e.dataset.list || (e.dataset.first = "0"), _we58Look(e));
        }));
    } catch (e) {}
    return t;
  };
})(weIndentP);
_weStylesCss = (function (e) {
  return function () {
    const t = e.apply(this, arguments),
      n = document.getElementById("weStyleCss"),
      o = (we && we.data.styles) || {};
    if (!n) return t;
    n.textContent = n.textContent.replace(/line-height:([^;}!]+)(?=[;}])/g, "line-height:$1!important");
    let a = "";
    return (
      Object.keys(o).forEach(function (e) {
        const t = o[e] || {},
          n = e === we.data.default ? "#weDoc .we-p" : '#weDoc .we-p[data-style="' + e.replace(/["\\]/g, "") + '"]',
          i = [];
        (t.sc && i.push("font-variant:small-caps"), t.right && i.push("padding-right:" + _wePx(t.right)), i.length && (a += n + "{" + i.join(";") + "}"));
      }),
      (n.textContent += a),
      t
    );
  };
})(_weStylesCss);
const WE58_SHADES = [
  ["", "No colour"],
  ["F2F2F2", "Light grey"],
  ["D9D9D9", "Grey"],
  ["DEEAF6", "Light blue"],
  ["E2EFD9", "Light green"],
  ["FFF2CC", "Light yellow"],
  ["FBE4D5", "Light orange"],
  ["EDE2F6", "Light purple"],
];
function we58Border(e) {
  if (!we) return;
  _weBack();
  const t = _weSelParas().filter(function (e) {
    return !e.classList.contains("we-lockp");
  });
  (_weMenusClose(),
    t.length
      ? (_weSnap("format"),
        t.forEach(function (t) {
          const n = t.dataset,
            o = (null != n.bdr ? n.bdr : n.bdr0 || "").split(" ").filter(Boolean);
          let a;
          ((a =
            "none" === e
              ? []
              : "box" === e
                ? ["t", "l", "b", "r"]
                : "tb" === e
                  ? ["t", "b"]
                  : o.indexOf(e) >= 0
                    ? o.filter(function (t) {
                        return t !== e;
                      })
                    : o.concat([e])),
            (n.bdr = ["t", "l", "b", "r"]
              .filter(function (e) {
                return a.indexOf(e) >= 0;
              })
              .join(" ")),
            _we58Look(t));
        }),
        _weChanged(),
        _wePagSoon(),
        _weFocusDoc())
      : showToast("Put the cursor in a paragraph first."));
}
function we58Shade(e) {
  if (!we) return;
  _weBack();
  const t = _weSelParas().filter(function (e) {
    return !e.classList.contains("we-lockp");
  });
  (_weMenusClose(),
    t.length
      ? (_weSnap("format"),
        t.forEach(function (t) {
          ((t.dataset.shd = /^[0-9A-F]{6}$/i.test(e || "") ? e.toUpperCase() : ""), _we58Look(t));
        }),
        _weChanged(),
        _weFocusDoc())
      : showToast("Put the cursor in a paragraph first."));
}
function _we58Restyle(e, t) {
  const n = we.data.styles[e];
  if (!n) return;
  (Object.assign(n, t), (we.restyle = we.restyle || {}));
  const o = Object.assign({}, we.restyle[e] || {});
  (["f", "sz", "b", "i", "u", "caps", "sc", "c", "align", "before", "after", "line", "left", "right", "first", "kn"].forEach(function (e) {
    e in t && (o[e] = t[e]);
  }),
    (we.restyle[e] = o),
    _weStylesCss(),
    _weChanged(),
    _wePagSoon());
}
function we58StyleDlg(e) {
  if (!we) return;
  if (!e) {
    const t = _we58Here();
    e = (t && t.p.dataset.style) || we.data.default;
  }
  const t = (we.data.styles || {})[e];
  if (!t) return;
  _weMenusClose();
  const n = _we58Unit(),
    o = function (e) {
      return _we58Fix((e || 0) / n.pt, n.dp);
    },
    a = [["", "Automatic"]].concat(
      WE_COLORS.map(function (e) {
        return [e[0].slice(1).toUpperCase(), e[1]];
      }),
    );
  t.c &&
    !a.some(function (e) {
      return e[0] === t.c;
    }) &&
    a.push([t.c, "#" + t.c]);
  const i = _we58DocFonts().concat(
    WE58_FONTS.filter(function (e) {
      return _we58DocFonts().indexOf(e) < 0;
    }),
  );
  ((WE58.styleId = e),
    _we58Modal(
      "we58StyleBackdrop",
      "Modify the style: " + _weStyleName(e, t),
      function () {
        return (
          '<p class="we58-mnote">Every paragraph in this style changes, here and in the Word file.</p><div class="we58-form"><label class="we58-field"><span>Font</span><input id="we58SdFont" list="we58SdFonts" value="' +
          _weEsc(t.f || "") +
          '" autocomplete="off" spellcheck="false"><datalist id="we58SdFonts">' +
          i
            .map(function (e) {
              return '<option value="' + _weEsc(e) + '">';
            })
            .join("") +
          "</datalist></label>" +
          _we58In("we58SdSize", "Size", t.sz || 11, 'type="number" min="6" max="96" step="0.5" inputmode="decimal"') +
          _we58Sel("we58SdColor", a, t.c || "", "Colour") +
          _we58Sel(
            "we58SdAlign",
            [
              ["left", "Left"],
              ["center", "Centred"],
              ["right", "Right"],
              ["justify", "Justified"],
            ],
            t.align || "left",
            "Alignment",
          ) +
          '<div class="we58-span2"><div class="we58-checks">' +
          _we58Chk("we58SdB", "Bold", t.b) +
          _we58Chk("we58SdI", "Italic", t.i) +
          _we58Chk("we58SdU", "Underline", t.u) +
          _we58Chk("we58SdCaps", "All capitals", t.caps) +
          _we58Chk("we58SdSc", "Small capitals", t.sc) +
          _we58Chk("we58SdKn", "Keep with next", t.kn || null != t.ol) +
          "</div></div>" +
          _we58In("we58SdBefore", "Space before (points)", t.before || 0, 'type="number" min="0" max="96" step="1" inputmode="decimal"') +
          _we58In("we58SdAfter", "Space after (points)", t.after || 0, 'type="number" min="0" max="96" step="1" inputmode="decimal"') +
          _we58In("we58SdLine", "Line spacing (lines)", t.line > 0 ? t.line : 1.15, 'type="number" min="0.8" max="3" step="0.05" inputmode="decimal"') +
          _we58In("we58SdLeft", "Left indent (" + n.n + ")", o(t.left), 'type="number" min="0" max="25" step="0.1" inputmode="decimal"') +
          _we58In("we58SdRight", "Right indent (" + n.n + ")", o(t.right), 'type="number" min="0" max="25" step="0.1" inputmode="decimal"') +
          _we58In("we58SdFirst", "First line (" + n.n + ", less than 0 hangs)", o(t.first), 'type="number" min="-25" max="25" step="0.1" inputmode="decimal"') +
          '<div class="we58-span2"><span class="we58-legend">Preview</span><div class="we58-prev" id="we58SdPrev"></div></div></div>'
        );
      },
      _we58StyleApply,
      "OK",
    ));
  const s = function () {
    const n = document.getElementById("we58SdPrev");
    n &&
      ((n.textContent = _weStyleName(e, t) + ": the quick brown fox jumps over the lazy dog."),
      (n.style.cssText =
        "font-family:" +
        (_weFont(_we58V("we58SdFont")) || "inherit") +
        ";font-size:" +
        (4 * Math.max(10, Math.min(28, Number(_we58V("we58SdSize")) || 11))) / 3 +
        "px;font-weight:" +
        (_we58V("we58SdB") ? 700 : 400) +
        ";font-style:" +
        (_we58V("we58SdI") ? "italic" : "normal") +
        ";text-decoration:" +
        (_we58V("we58SdU") ? "underline" : "none") +
        ";text-transform:" +
        (_we58V("we58SdCaps") ? "uppercase" : "none") +
        ";font-variant:" +
        (_we58V("we58SdSc") ? "small-caps" : "normal") +
        ";color:" +
        (_we58V("we58SdColor") ? "#" + _we58V("we58SdColor") : "#000") +
        ";text-align:" +
        _we58V("we58SdAlign")));
  };
  (document
    .getElementById("we58StyleBackdrop")
    .querySelectorAll("input, select")
    .forEach(function (e) {
      (e.addEventListener("input", s), e.addEventListener("change", s));
    }),
    s());
}
function _we58StyleApply() {
  const e = WE58.styleId,
    t = _we58Unit(),
    n = function (e, t, n) {
      const o = Number(String(_we58V(e) || "").replace(",", "."));
      return isFinite(o) && o >= t && o <= n ? o : null;
    },
    o = String(_we58V("we58SdFont") || "").trim();
  if (o && !/^[A-Za-z][A-Za-z0-9 .\-]{1,39}$/.test(o)) return (showToast("That isn't a font's name."), !1);
  const a = n("we58SdSize", 6, 96),
    i = n("we58SdBefore", 0, 96),
    s = n("we58SdAfter", 0, 96),
    r = n("we58SdLine", 0.8, 3),
    l = n("we58SdLeft", 0, 25),
    c = n("we58SdRight", 0, 25),
    u = n("we58SdFirst", -25, 25);
  if (
    [a, i, s, r, l, c, u].some(function (e) {
      return null == e;
    })
  )
    return (showToast("A number there is out of range: size 6 to 96, spacing 0 to 96, lines 0.8 to 3."), !1);
  (_weSnap("style"),
    _we58Restyle(e, {
      f: o || null,
      sz: a,
      b: _we58V("we58SdB"),
      i: _we58V("we58SdI"),
      u: _we58V("we58SdU"),
      caps: _we58V("we58SdCaps"),
      sc: _we58V("we58SdSc"),
      c: _we58V("we58SdColor") || null,
      align: _we58V("we58SdAlign"),
      before: i,
      after: s,
      line: Math.round(100 * r) / 100,
      left: Math.round(l * t.pt * 10) / 10,
      right: Math.round(c * t.pt * 10) / 10,
      first: Math.round(u * t.pt * 10) / 10,
      kn: _we58V("we58SdKn"),
    }),
    showToast("The style is changed everywhere it is used."));
}
function we58StyleMatch(e) {
  if (!we) return;
  _weMenusClose();
  const t = _we58Here();
  if (!t) return void showToast("Put the cursor in the words whose look the style should take.");
  const n = t.f,
    o = t.st,
    a = t.p.dataset;
  (_weSnap("style"),
    _we58Restyle(e, {
      f: n.f || o.f || null,
      sz: n.z || o.sz,
      b: null != n.b ? !!n.b : !!o.b,
      i: null != n.i ? !!n.i : !!o.i,
      u: null != n.u ? !!n.u : !!o.u,
      c: n.c || o.c || null,
      align: a.align || o.align || "left",
    }),
    showToast(_weStyleName(e, we.data.styles[e]) + " now looks like the words at the cursor."));
}

function _we58Toggle(e) {
  const t = _we58Here();
  if (t) {
    if ((_weSnap("format"), "uk" === e)) {
      if ("double" === t.f.uk) (_weBack(), _weWrapSel("uk", "", {}));
      else {
        _weBack();
        try {
          document.queryCommandState("underline") && document.execCommand("underline", !1, null);
        } catch (e) {}
        (_weKeep(), _weWrapSel("uk", "double", {}));
      }
    } else {
      const n = null != t.f[e] ? t.f[e] : !!t.st[e];
      (_weBack(), _weWrapSel(e, n ? "0" : "1", {}));
    }
    (_weKeep(), _weChanged(), _weToolState());
  }
}
function _we58Before12() {
  _weBack();
  const e = _weSelParas().filter(function (e) {
    return !e.classList.contains("we-lockp");
  });
  if (!e.length) return;
  _weSnap("format");
  const t = e.every(function (e) {
    const t = e.dataset.sp0 ? _we58Sp0(e) : null;
    return (null != e.dataset.sb ? Number(e.dataset.sb) : t ? t[0] : _weStyleOf(e.dataset.style).before || 0) >= 12;
  });
  (e.forEach(function (e) {
    ((e.dataset.sb = t ? "0" : "12"), _we58Look(e));
  }),
    _weChanged(),
    _wePagSoon());
}
!(function () {
  const e = {
    NoSpacing: {
      name: "No Spacing",
      b: !1,
      i: !1,
      u: !1,
      sz: 11,
      f: "Cambria",
      c: null,
      caps: !1,
      align: "left",
      before: 0,
      after: 0,
      line: 1,
      left: 0,
      first: 0,
      next: null,
      list: null,
    },
    Heading4: {
      name: "heading 4",
      b: !0,
      i: !0,
      u: !1,
      sz: 11,
      f: "Calibri",
      c: "4F81BD",
      caps: !1,
      align: "left",
      before: 10,
      after: 0,
      line: 1.15,
      left: 0,
      first: 0,
      next: "Normal",
      list: null,
      ol: 3,
    },
    Quote: {
      name: "Quote",
      b: !1,
      i: !0,
      u: !1,
      sz: 11,
      f: "Cambria",
      c: "000000",
      caps: !1,
      align: "left",
      before: 0,
      after: 10,
      line: 1.15,
      left: 0,
      first: 0,
      next: "Normal",
      list: null,
    },
    IntenseQuote: {
      name: "Intense Quote",
      b: !0,
      i: !0,
      u: !1,
      sz: 11,
      f: "Cambria",
      c: "4F81BD",
      caps: !1,
      align: "left",
      before: 10,
      after: 14,
      line: 1.15,
      left: 46.8,
      first: 0,
      next: "Normal",
      list: null,
      right: 46.8,
    },
    ListParagraph: {
      name: "List Paragraph",
      b: !1,
      i: !1,
      u: !1,
      sz: 11,
      f: "Cambria",
      c: null,
      caps: !1,
      align: "left",
      before: 0,
      after: 10,
      line: 1.15,
      left: 36,
      first: 0,
      next: null,
      list: null,
    },
  };
  Object.keys(e).forEach(function (t) {
    (WE_BLANK.styles[t] || (WE_BLANK.styles[t] = e[t]), WE_BLANK.offer.indexOf(t) < 0 && WE_BLANK.offer.push(t));
  });
  const t = function (e, t, n, o, a, i, s, r, l, c, u) {
      return Object.assign({}, WE57_BASE, { f: e, sz: t, b: n, i: o, c: a, align: i, before: s, after: r, line: l, left: c || 0, right: u || 0 });
    },
    n = {
      academic: {
        NoSpacing: t("Times New Roman", 12, !1, !1, null, "left", 0, 0, 1),
        Heading4: t("Times New Roman", 12, !1, !0, null, "left", 10, 2, 1.15),
        Quote: t("Times New Roman", 12, !1, !1, null, "left", 0, 8, 1.5, 36, 36),
        IntenseQuote: t("Times New Roman", 12, !0, !0, null, "left", 10, 10, 1.5, 36, 36),
        ListParagraph: t("Times New Roman", 12, !1, !1, null, "left", 0, 8, 1.5, 36),
      },
      modern: {
        NoSpacing: t("Arial", 11, !1, !1, null, "left", 0, 0, 1),
        Heading4: t("Arial", 11, !0, !1, "404040", "left", 10, 2, 1.15),
        Quote: t("Arial", 11, !1, !0, "595959", "left", 0, 8, 1.4, 36, 36),
        IntenseQuote: t("Arial", 11, !0, !0, "1F3864", "left", 10, 10, 1.4, 36, 36),
        ListParagraph: t("Arial", 11, !1, !1, null, "left", 0, 8, 1.4, 36),
      },
      classic: {
        NoSpacing: t("Georgia", 11, !1, !1, null, "left", 0, 0, 1),
        Heading4: t("Georgia", 11, !1, !0, null, "left", 10, 2, 1.15),
        Quote: t("Georgia", 11, !1, !0, null, "left", 0, 8, 1.5, 36, 36),
        IntenseQuote: t("Georgia", 11, !0, !0, null, "left", 10, 10, 1.5, 36, 36),
        ListParagraph: t("Georgia", 11, !1, !1, null, "left", 0, 8, 1.5, 36),
      },
    };
  Object.keys(n).forEach(function (e) {
    WE57_DESIGNS[e] && Object.assign(WE57_DESIGNS[e].styles, n[e]);
  });
})();
_we57Put = (function (e) {
  return function (t) {
    const n = e.apply(this, arguments),
      o = WE57_DESIGNS[t];
    return (
      n &&
        o &&
        we.restyle &&
        Object.keys(we.restyle).forEach(function (e) {
          ["left", "right", "first"].forEach(function (t) {
            o.styles[e] && o.styles[e][t] && (we.restyle[e][t] = o.styles[e][t]);
          });
        }),
      n
    );
  };
})(_we57Put);
WE_GALLERY.splice(
  0,
  WE_GALLERY.length,
  "Normal",
  "NoSpacing",
  "Heading1",
  "Heading2",
  "Heading3",
  "Title",
  "Subtitle",
  "Quote",
  "IntenseQuote",
  "ListParagraph",
  "Caption",
);

WE58_KEYS.push(
  [
    "D",
    "Font window",
    function (e) {
      return !e.shiftKey && !e.altKey && "d" === e.key.toLowerCase();
    },
    function () {
      we58FontDlg();
    },
  ],
  [
    "Shift+A",
    "All capitals",
    function (e) {
      return e.shiftKey && !e.altKey && "KeyA" === e.code;
    },
    function () {
      _we58Toggle("caps");
    },
  ],
  [
    "Shift+K",
    "Small capitals",
    function (e) {
      return e.shiftKey && !e.altKey && "KeyK" === e.code;
    },
    function () {
      _we58Toggle("sc");
    },
  ],
  [
    "Shift+D",
    "Double underline",
    function (e) {
      return e.shiftKey && !e.altKey && "KeyD" === e.code;
    },
    function () {
      _we58Toggle("uk");
    },
  ],
  [
    "0",
    "12 points before the paragraph, or none",
    function (e) {
      return !e.shiftKey && !e.altKey && "Digit0" === e.code;
    },
    function () {
      _we58Before12();
    },
  ],
);
const WE58_LOOK_SIDES = { grid: "t l b r h v", lines: "t b h", academic: "t b", banded: "t b h", none: "" };
function _we58TRows(e) {
  return Array.prototype.slice.call(e.querySelectorAll(":scope > table > tbody > tr:not(.we-gap)"));
}
function _we58Tds(e) {
  return Array.prototype.filter.call(e.querySelectorAll(":scope > td"), function (e) {
    return !!e.querySelector(":scope > .we-cell");
  });
}
function _we58TblDraw(e) {
  if (!e || null == e.dataset.tb) return;
  const t = e.dataset.tb.split(" "),
    n = function (e) {
      return t.indexOf(e) >= 0;
    },
    o = _we58TRows(e),
    a = o.length - 1,
    i = e.dataset.tlook || "";
  o.forEach(function (e, t) {
    const o = _we58Tds(e);
    o.forEach(function (e, s) {
      const r = Math.max(1, e.rowSpan || 1),
        l = { t: n(0 === t ? "t" : "h"), b: n(t + r - 1 >= a ? "b" : "h"), l: n(0 === s ? "l" : "v"), r: s === o.length - 1 ? n("r") : n("v") };
      ((e.dataset.bd || "").split(" ").forEach(function (e) {
        e in l && (l[e] = !0);
      }),
        (e.dataset.bn || "").split(" ").forEach(function (e) {
          e in l && (l[e] = !1);
        }));
      const c = function (e, t) {
        return l[e]
          ? "academic" === i && t
            ? "calc(var(--wk) * 1.5px) solid #000"
            : "banded" !== i || t || ("t" !== e && "b" !== e)
              ? "calc(var(--wk) * 1px) solid #000"
              : "calc(var(--wk) * 1px) solid #BFBFBF"
          : "1px dashed #B9C6DC";
      };
      ((e.style.borderTop = c("t", 0 === t)),
        (e.style.borderBottom = c("b", t + r - 1 >= a)),
        (e.style.borderLeft = c("l", !1)),
        (e.style.borderRight = c("r", !1)));
    });
  });
}
function _we58TblDrawAll(e) {
  (e || _weDoc()).querySelectorAll(".we-tbl").forEach(_we58TblDraw);
}
function _we58TblHere() {
  _weBack();
  const e = _weCellHere(),
    t = e && e.closest(".we-tbl");
  if (!t || !_weDoc().contains(t)) return null;
  if (t.classList.contains("we-tbl-locked")) return (showToast("This table is kept as it is: change it in Word."), null);
  const n = e.closest("td"),
    o = n.parentNode;
  return { tbl: t, cell: e, td: n, tr: o, r: _we58TRows(t).indexOf(o), i: _we58Tds(o).indexOf(n) };
}
function _we58NewTd(e) {
  const t = document.createElement("td"),
    n = document.createElement("div");
  ((n.className = "we-cell"), (n.contentEditable = "true"), n.setAttribute("role", "textbox"), n.setAttribute("aria-multiline", "true"));
  const o = e && e.querySelector(":scope > .we-cell");
  o && (n.dataset.like = o.dataset.cell || o.dataset.like || "");
  const a = o && o.querySelector(".we-p");
  return (
    (n.innerHTML = '<p class="we-p" data-style="' + _weEsc(a ? a.dataset.style : we.data.default) + '"><br></p>'),
    t.appendChild(n),
    e && e.dataset.va && ((t.dataset.va = e.dataset.va), (t.style.verticalAlign = e.style.verticalAlign)),
    t
  );
}
function we58TblOp(e) {
  if (!we) return;
  _weMenusClose();
  const t = _we58TblHere();
  if (!t) return void ("del" !== e && showToast("Put the cursor in a table first."));
  const n = t.tbl,
    o = !!n.dataset.new;
  if ("del" !== e && n.dataset.merged) return void showToast("Joined cells: change rows and columns in Word");
  _weSnap("table");
  const a = _we58TRows(n);
  let i = null;
  if ("above" === e || "below" === e) {
    const n = document.createElement("tr");
    (_we58Tds(t.tr).forEach(function (e) {
      n.appendChild(_we58NewTd(e));
    }),
      t.tr.parentNode.insertBefore(n, "above" === e ? t.tr : t.tr.nextSibling),
      (i = n.querySelector(".we-cell")));
  } else if ("left" === e || "right" === e)
    a.forEach(function (n) {
      const o = _we58Tds(n),
        a = o[Math.min(t.i, o.length - 1)],
        s = _we58NewTd(a);
      (n.insertBefore(s, "left" === e ? a : a.nextSibling), n === t.tr && (i = s.querySelector(".we-cell")));
    });
  else if ("delrow" === e)
    if (a.length <= 1) n.remove();
    else {
      const e = a[t.r + 1] || a[t.r - 1];
      (t.tr.remove(), (i = e && e.querySelector(".we-cell")));
    }
  else if ("delcol" === e)
    _we58Tds(t.tr).length <= 1
      ? n.remove()
      : a.forEach(function (e) {
          const n = _we58Tds(e);
          if ((n[t.i] && n[t.i].remove(), e === t.tr)) {
            const n = _we58Tds(e);
            i = (n[t.i] || n[t.i - 1]).querySelector(".we-cell");
          }
        });
  else if ("del" === e) {
    const e = n.nextElementSibling || n.previousElementSibling;
    (n.remove(), e && _weCaretAt(e.classList.contains("we-p") ? e : e.querySelector(".we-p") || e, !0));
  }
  (n.isConnected && (o ? _weRenameCells(n) : (n.dataset.st58 = "rows"), _we58TblDraw(n)),
    _weNormalize(),
    _weChanged(),
    _wePagSoon(),
    i && (i.focus(), _weCaretAt(i.querySelector(".we-p") || i, !0)),
    _weToolState());
}
function we58TblLook(e) {
  const t = _we58TblHere();
  if ((_weMenusClose(), !t || !(e in WE58_LOOK_SIDES))) return;
  _weSnap("table");
  const n = t.tbl;
  ((n.dataset.tlook = e),
    (n.dataset.look58 = "1"),
    (n.dataset.tb = WE58_LOOK_SIDES[e]),
    _we58TRows(n).forEach(function (t, n) {
      _we58Tds(t).forEach(function (t) {
        if ((delete t.dataset.bd, delete t.dataset.bn, "academic" === e && 0 === n && (t.dataset.bd = "b"), "banded" === e)) {
          const e = 0 === n ? "DEEAF6" : n % 2 == 0 ? "F2F2F2" : "";
          ((t.dataset.shd = e), (t.style.background = e ? "#" + e : ""));
        }
      });
    }),
    n.dataset.new || (n.dataset.x58 = "1"),
    _we58TblDraw(n),
    _weChanged(),
    _weToolState());
}
function we58TblHeader() {
  const e = _we58TblHere();
  if (!e) return;
  _weSnap("table");
  const t = e.tbl,
    n = "1" === (null != t.dataset.thdr ? t.dataset.thdr : t.dataset.hdr0 || "");
  ((t.dataset.thdr = n ? "0" : "1"),
    t.dataset.new || (t.dataset.x58 = "1"),
    _weChanged(),
    _weToolState(),
    showToast(n ? "The first row no longer repeats on each page." : "Header row on every page"));
}
function we58TblShade(e) {
  const t = _we58TblHere();
  if ((_weMenusClose(), !t)) return;
  _weSnap("table");
  (_we58SelTds(t).forEach(function (t) {
    ((t.dataset.shd = /^[0-9A-F]{6}$/i.test(e || "") ? e.toUpperCase() : ""), (t.style.background = t.dataset.shd ? "#" + t.dataset.shd : ""));
  }),
    t.tbl.dataset.new || (t.tbl.dataset.x58 = "1"),
    _weChanged());
}
function we58TblAlign(e) {
  const t = _we58TblHere();
  (_weMenusClose(),
    t &&
      (_weSnap("table"),
      _we58SelTds(t).forEach(function (t) {
        ((t.dataset.va = e), (t.style.verticalAlign = "center" === e ? "middle" : e));
      }),
      t.tbl.dataset.new || (t.tbl.dataset.x58 = "1"),
      _weChanged()));
}
function we58TblEqual() {
  const e = _we58TblHere();
  e &&
    (e.tbl.dataset.merged
      ? showToast("This table has joined cells: its columns keep their widths.")
      : (_weSnap("table"),
        (e.tbl.dataset.eq58 = "1"),
        e.tbl.dataset.new || (e.tbl.dataset.x58 = "1"),
        _weChanged(),
        _wePagSoon(),
        showToast("Every column is as wide as the others.")));
}
function _we58SelTds(e) {
  const t = window.getSelection();
  if (!t.rangeCount || t.isCollapsed) return [e.td];
  const n = t.getRangeAt(0),
    o = Array.prototype.filter.call(e.tbl.querySelectorAll(":scope > table > tbody > tr > td"), function (e) {
      return n.intersectsNode(e);
    });
  return o.length ? o : [e.td];
}
function _we58CellX(e, t) {
  const n = {},
    o = e.dataset.shd0 || "",
    a = e.dataset.va0 || "top",
    i = null != e.dataset.shd ? e.dataset.shd : o,
    s = null != e.dataset.va ? e.dataset.va : a;
  return (
    "new" === t ? ((n.shd = i), (n.va = s)) : "table" === t ? (i && (n.shd = i), "top" !== s && (n.va = s)) : (i !== o && (n.shd = i), s !== a && (n.va = s)),
    Object.keys(n).length ? n : null
  );
}
function _we58TblX(e, t) {
  ((e.dataset.look58 || (e.dataset.new && e.dataset.tlook && "grid" !== e.dataset.tlook)) && (t.look = e.dataset.tlook),
    null != e.dataset.thdr && e.dataset.thdr !== (e.dataset.hdr0 || "0") && (t.hdr = "1" === e.dataset.thdr),
    "1" === e.dataset.eq58 && (t.eq = !0));
}

function _weTableHtml(e) {
  const t = !!e.locked,
    n = (e.rows || []).some(function (e) {
      return e.some(function (e) {
        return e.span > 1 || e.rows > 1 || e.vm;
      });
    });
  let o =
    '<div class="we-tbl' +
    (t ? " we-tbl-locked" : "") +
    '" contenteditable="false" data-id="' +
    _weEsc(e.id) +
    '"' +
    (t ? ' data-why="' + _weEsc(e.locked) + '"' : "") +
    (null != e.tb ? ' data-tb="' + _weEsc(e.tb) + '"' : "") +
    (e.hdr ? ' data-hdr0="1"' : "") +
    (n ? ' data-merged="1"' : "") +
    "><table><tbody>";
  return (
    (e.rows || []).forEach(function (e) {
      const mark = e[0] && e[0].tr;
      ((o += mark ? '<tr data-tr="' + _weEsc(mark.slice(0, 3).join("|")) + '">' : "<tr>"),
        e.forEach(function (e) {
          if ("continue" === e.vm) return;
          const n = [];
          (e.fill && n.push("background:#" + _weEsc(e.fill)),
            e.va && n.push("vertical-align:" + ("center" === e.va ? "middle" : "bottom")),
            (o +=
              "<td" +
              (e.span > 1 ? ' colspan="' + e.span + '"' : "") +
              (e.rows > 1 ? ' rowspan="' + e.rows + '"' : "") +
              (e.fill ? ' data-shd0="' + _weEsc(e.fill) + '"' : "") +
              (e.va ? ' data-va0="' + _weEsc(e.va) + '"' : "") +
              (e.bd ? ' data-bd="' + _weEsc(e.bd) + '"' : "") +
              (e.bn ? ' data-bn="' + _weEsc(e.bn) + '"' : "") +
              (n.length ? ' style="' + n.join(";") + '"' : "") +
              '><div class="we-cell" data-cell="' +
              e.r +
              "." +
              e.c +
              '" contenteditable="' +
              (t ? "false" : "true") +
              '" role="textbox" aria-multiline="true" aria-label="Table cell, row ' +
              (e.r + 1) +
              ", column " +
              (e.c + 1) +
              '">' +
              ((e.blocks || []).map(_weBlockHtml).join("") || '<p class="we-p" data-style="' + _weEsc(we.data.default) + '"><br></p>') +
              "</div></td>"));
        }),
        (o += "</tr>"));
    }),
    o + "</tbody></table></div>"
  );
}
_weNewTableHtml = (function (e) {
  return function () {
    return e.apply(this, arguments).replace('data-new="1"', 'data-new="1" data-tb="t l b r h v" data-tlook="grid"');
  };
})(_weNewTableHtml);
_weRender = (function (e) {
  return function () {
    const t = e.apply(this, arguments);
    try {
      _we58TblDrawAll();
    } catch (e) {}
    return t;
  };
})(_weRender);
weTableInsert = (function (e) {
  return function () {
    const t = e.apply(this, arguments);
    try {
      _we58TblDrawAll();
    } catch (e) {}
    return t;
  };
})(weTableInsert);
function weTableOp(e) {
  we58TblOp({ row: "below", col: "right", delrow: "delrow", delcol: "delcol", del: "del" }[e] || e);
}

function _weCellMove(e, t) {
  const n = e.closest(".we-tbl"),
    o = Array.prototype.slice.call(n.querySelectorAll(".we-cell")),
    a = o.indexOf(e);
  let i = o[a + (t ? -1 : 1)];
  if (!(i || t || n.dataset.merged || n.classList.contains("we-tbl-locked"))) return (_weKeep(), void we58TblOp("below"));
  i && (i.focus(), _weCaretAt(i.querySelector(".we-p") || i, !1));
}
function _weItems(e) {
  const t = [];
  for (let n = e.firstElementChild; n; n = n.nextElementSibling)
    if (n.classList.contains("we-p"))
      if (n.dataset.id) {
        const e = _weP(n);
        t.push(n.classList.contains("we-lockp") || JSON.stringify(e) === we.orig[n.dataset.id] ? { id: n.dataset.id } : { id: n.dataset.id, p: e });
      } else {
        const e = { p: _weP(n) };
        (n.dataset.from && (e.from = n.dataset.from), t.push(e));
      }
    else if (n.classList.contains("we-tbl") && !n.dataset.id) {
      const e = {
        rows: _we58TRows(n).map(function (e) {
          return _we58Tds(e).map(function (e) {
            const t = _weItems(e.querySelector(":scope > .we-cell")),
              n = _we58CellX(e, "table");
            return n ? Object.assign({ items: t }, n) : t;
          });
        }),
      };
      (_we58TblX(n, e), t.push({ tbl: e }));
    } else if (n.classList.contains("we-tbl")) {
      if (n.classList.contains("we-tbl-locked")) {
        t.push({ id: n.dataset.id });
        continue;
      }
      if (n.dataset.st58) {
        const e = _we58TRows(n).map(function (e) {
            return _we58Tds(e).map(function (e) {
              const t = e.querySelector(":scope > .we-cell"),
                o = null != t.dataset.like ? "" : t.dataset.cell,
                a = o ? { c: o } : { like: t.dataset.like || "" },
                i = _weItems(t);
              return ((o && JSON.stringify(i) === we.orig[n.dataset.id + "|" + o]) || (a.items = i), Object.assign(a, _we58CellX(e, o ? "file" : "new") || {}));
            });
          }),
          o = { id: n.dataset.id, rows: e };
        (_we58TblX(n, o), t.push(o));
        continue;
      }
      const e = {};
      n.querySelectorAll(":scope > table > tbody > tr > td > .we-cell").forEach(function (t) {
        const o = _weItems(t),
          a = n.dataset.id + "|" + t.dataset.cell;
        JSON.stringify(o) !== we.orig[a] && (e[t.dataset.cell] = o);
      });
      const o = { id: n.dataset.id };
      if ((Object.keys(e).length && (o.cells = e), n.dataset.x58)) {
        _we58TblX(n, o);
        const e = {};
        (n.querySelectorAll(":scope > table > tbody > tr > td").forEach(function (t) {
          const n = _we58CellX(t, "file");
          n && (e[t.querySelector(":scope > .we-cell").dataset.cell] = n);
        }),
          Object.keys(e).length && (o.cellx = e));
      }
      t.push(o);
    } else n.classList.contains("we-locked") && _weItems315(n, t);
  return t;
}

(function () {
  const e = WE57_TEMPLATES;
  ((e.proposal = {
    name: "Research proposal",
    file: "Research proposal",
    lines: [
      ["Normal", "[NAME OF YOUR INSTITUTION]", "ph c B"],
      ["Normal", "[FACULTY OR COLLEGE]", "ph c B"],
      ["Normal", "[SCHOOL OR DEPARTMENT]", "ph c B"],
      ["Normal", "", "c"],
      ["Normal", "RESEARCH PROPOSAL", "c B"],
      ["Title", "[THE TITLE OF YOUR STUDY, IN CAPITALS]", "ph"],
      ["Normal", "BY", "c B"],
      ["Normal", "[Your full name and index or student number]", "ph c"],
      ["Normal", "[Each member of the group on a line of their own]", "ph c"],
      ["Normal", "", "c"],
      ["Normal", "[A research proposal submitted to the department of …, in partial fulfilment of the requirements for the award of …]", "ph c"],
      ["Normal", "[Month and year]", "ph c"],
      ["Normal", "", "toc pb"],
      ["Heading1", "ABSTRACT", "pb c"],
      [
        "Normal",
        "[Introduction: the problem and why it matters, in two or three sentences. Aim: what the study sets out to do. Methodology: the design, the setting, who takes part, how many and how they are chosen, and how the data are collected. Analysis: how the data will be analysed.]",
        "ph",
      ],
      ["Normal", "[Keywords: four to six words, separated by commas]", "ph"],
      ["Heading1", "CHAPTER ONE: INTRODUCTION", "pb c"],
      ["Heading2", "1.0 Background of the Study"],
      ["Normal", "[Start with the world, then the region, then the country and the place of the study. Cite a source for every claim.]", "ph"],
      ["Heading2", "1.1 Problem Statement"],
      ["Normal", "[What is wrong, where and for whom; what is already known, and what is not yet known. Cite the evidence.]", "ph"],
      ["Heading2", "1.2 Research Objectives"],
      ["Heading3", "1.2.1 General Objective"],
      ["Normal", "[To assess … among … in …]", "ph"],
      ["Heading3", "1.2.2 Specific Objectives"],
      ["Normal", "[To determine …]", "ph n"],
      ["Normal", "[To examine …]", "ph n"],
      ["Normal", "[To compare …]", "ph n"],
      ["Heading3", "1.2.3 Research Questions"],
      ["Normal", "[One question for each specific objective: What is …?]", "ph n"],
      ["Normal", "[How does …?]", "ph n"],
      ["Normal", "[Is there a difference between …?]", "ph n"],
      ["Heading2", "1.3 Significance of the Study"],
      ["Normal", "[Who will gain from the findings, and how: practice, policy, education, further research.]", "ph"],
      ["Heading2", "1.4 Scope of the Study"],
      ["Normal", "[What the study covers and what it leaves out: the place, the people, the time, the subject.]", "ph"],
      ["Heading2", "1.5 Limitations of the Study"],
      ["Normal", "[What may weaken the findings, and how you will lessen it.]", "ph"],
      ["Heading2", "1.6 Organisation of the Study"],
      ["Normal", "[What each chapter contains, in a sentence each.]", "ph"],
      ["Heading1", "CHAPTER TWO: LITERATURE REVIEW", "pb c"],
      ["Heading2", "2.0 Introduction"],
      ["Normal", "[How the review is organised, and where the studies were found.]", "ph"],
      ["Heading2", "2.1 [A theme that follows your first specific objective]", "ph"],
      ["Normal", "[What studies found, compared and grouped; each sentence cited.]", "ph"],
      ["Heading2", "2.2 [A theme that follows your second specific objective]", "ph"],
      ["Normal", "[Go on in the same way.]", "ph"],
      ["Heading2", "2.3 Summary of the Literature Review"],
      ["Normal", "[What is known, what is not, and the gap this study fills.]", "ph"],
      ["Heading1", "CHAPTER THREE: METHODOLOGY", "pb c"],
      ["Heading2", "3.0 Introduction"],
      ["Normal", "[What this chapter describes.]", "ph"],
      ["Heading2", "3.1 Study Design"],
      ["Normal", "[The design, and why it suits the objectives.]", "ph"],
      ["Heading2", "3.2 Study Setting"],
      ["Normal", "[Where the study takes place, and what matters about the place.]", "ph"],
      ["Heading2", "3.3 Study Population"],
      ["Normal", "[Who the study is about, and how many there are.]", "ph"],
      ["Heading2", "3.4 Sample Size"],
      ["Normal", "[How many will take part, and how the number was worked out, with each figure shown.]", "ph"],
      ["Heading2", "3.5 Sampling Technique"],
      ["Normal", "[How the participants are chosen, step by step.]", "ph"],
      ["Heading2", "3.6 Inclusion and Exclusion Criteria"],
      ["Normal", "[Who may take part, and who may not.]", "ph"],
      ["Heading2", "3.7 Research Instrument"],
      ["Normal", "[The questionnaire or guide: its sections, where its questions come from, how it was tested.]", "ph"],
      ["Heading2", "3.8 Data Collection Procedure"],
      ["Normal", "[What happens, in order, from permission to the last questionnaire collected.]", "ph"],
      ["Heading2", "3.9 Data Analysis"],
      ["Normal", "[The software, and the tests used for each objective.]", "ph"],
      ["Heading2", "3.10 Ethical Considerations"],
      ["Normal", "[Approval, consent, privacy, the right to withdraw, and how the data are kept.]", "ph"],
      ["Heading1", "REFERENCES", "pb c"],
      ["Normal", "[Every source cited, in the style your school asks for (APA 7 most often), in alphabetical order.]", "ph"],
      ["Heading1", "APPENDICES", "pb c"],
      ["Heading2", "Appendix A: Questionnaire"],
      ["Normal", "[The questionnaire, as participants will see it.]", "ph"],
      ["Heading2", "Appendix B: Informed Consent Form"],
      ["Normal", "[The consent form.]", "ph"],
      ["Heading2", "Appendix C: Budget"],
      ["Normal", "[Each item, how many, what each costs, the total.]", "ph"],
      ["Heading2", "Appendix D: Work Plan"],
      ["Normal", "[Each activity and the months it takes.]", "ph"],
    ],
  }),
    (e.assignment = {
      name: "Assignment",
      file: "Assignment",
      lines: [
        ["Title", "[Title of the assignment]", "ph"],
        ["Subtitle", "[Course code and course name]", "ph"],
        ["Normal", "[Your name]", "ph c"],
        ["Normal", "[Index or student number]", "ph c"],
        ["Normal", "[Lecturer]", "ph c"],
        ["Normal", "[Date handed in]", "ph c"],
        ["Heading1", "The question", "pb"],
        ["Normal", "[Write out the question exactly as it was set.]", "ph"],
        ["Heading1", "Introduction"],
        ["Normal", "[What the question asks, and how you will answer it.]", "ph"],
        ["Heading1", "[First part of the answer]", "ph"],
        ["Normal", "[One point in each paragraph, with its evidence and its source.]", "ph"],
        ["Heading1", "[Second part of the answer]", "ph"],
        ["Normal", "[Go on in the same way.]", "ph"],
        ["Heading1", "Conclusion"],
        ["Normal", "[Answer the question in a few sentences.]", "ph"],
        ["Heading1", "References"],
        ["Normal", "[Every source you used, in the style your course asks for.]", "ph"],
      ],
    }),
    (e.lab = {
      name: "Lab report",
      file: "Lab report",
      lines: [
        ["Title", "[Title of the experiment]", "ph"],
        ["Subtitle", "[Your name, the course, the date of the experiment]", "ph"],
        ["Heading1", "Aim"],
        ["Normal", "[What the experiment sets out to find or show, in one or two sentences.]", "ph"],
        ["Heading1", "Introduction"],
        ["Normal", "[The theory behind it, with its sources.]", "ph"],
        ["Heading1", "Materials and Methods"],
        ["Heading2", "Materials"],
        ["Normal", "[Each item and its amount]", "ph b"],
        ["Normal", "[…]", "ph b"],
        ["Heading2", "Procedure"],
        ["Normal", "[What was done first]", "ph n"],
        ["Normal", "[What was done next]", "ph n"],
        ["Heading1", "Results"],
        ["Normal", "[What was observed and measured: tables and graphs, each numbered, with a caption.]", "ph"],
        ["Heading1", "Discussion"],
        ["Normal", "[What the results mean, how they compare with the theory, and the sources of error.]", "ph"],
        ["Heading1", "Conclusion"],
        ["Normal", "[Whether the aim was met.]", "ph"],
        ["Heading1", "References"],
        ["Normal", "[Every source you used.]", "ph"],
      ],
    }));
})();
function _we57Fill() {
  const e = we && WE57_TEMPLATES[we.tpl57];
  if (!e) return !1;
  let t = null,
    n = !1,
    o = !1;
  if (
    ((_weDoc().innerHTML = e.lines
      .map(function (e) {
        const a = " " + (e[2] || "") + " ",
          i = ['class="we-p"', 'data-style="' + e[0] + '"'],
          s = -1 !== a.indexOf(" n ");
        if ((s && !n && (t = "new" + we.nums++), (n = s), -1 !== a.indexOf(" toc ")))
          return (
            (o = !0),
            '<p class="we-p we58-tochere" data-style="' + _weEsc(we.data.default) + '"' + (-1 !== a.indexOf(" pb ") ? ' data-pb="1"' : "") + "><br></p>"
          );
        (-1 !== a.indexOf(" ph ") && i.push('data-ph="' + _weEsc(e[1]) + '"'),
          -1 !== a.indexOf(" b ") && i.push('data-list="bullet"', 'data-level="0"', 'data-num=""'),
          s && i.push('data-list="number"', 'data-level="0"', 'data-num="' + t + '"'),
          -1 !== a.indexOf(" r ") && i.push('data-align="right"'),
          -1 !== a.indexOf(" c ") && i.push('data-align="center"'),
          -1 !== a.indexOf(" pb ") && i.push('data-pb="1"'));
        let r = _weEsc(e[1]);
        return (r && -1 !== a.indexOf(" B ") && (r = "<b>" + r + "</b>"), "<p " + i.join(" ") + ">" + (r || "<br>") + "</p>");
      })
      .join("")),
    o)
  )
    try {
      _weTocStyles();
      const e = _weDoc().querySelector(".we58-tochere"),
        t = document.createElement("div");
      t.innerHTML = _weTocNewHtml("toc", "", "Contents", _weTocEntries("toc", ""));
      const n = t.firstElementChild;
      (e.dataset.pb && n && (n.dataset.pb = "1"), e.parentNode.replaceChild(n, e));
    } catch (e) {}
  return (_weRenumber(), _weCount(), !0);
}
function _weTocPages(e) {
  const t = _weDoc();
  if (!t.querySelector(":scope > .we-toc[data-new-toc]")) return;
  const n = t.getBoundingClientRect().top,
    o = _weZ(),
    a = {};
  (t.querySelectorAll(":scope > .we-p").forEach(function (t) {
    const i = _weOutline(t),
      s = null == i && _weIsCaption(t);
    if (null == i && !s) return;
    const r = _weTocKey(_weTextOf(t));
    r && (a[r] = a[r] || []).push({ pg: String(Math.max(1, Math.floor(((t.getBoundingClientRect().top - n) / o + 2) / e) + 1)), lv: s ? -1 : i });
  }),
    t.querySelectorAll(":scope > .we-toc[data-new-toc]").forEach(function (e) {
      const t = {};
      e.querySelectorAll(".we-te").forEach(function (e) {
        const n = a[e.dataset.t],
          o = e.querySelector(".we-tpg");
        if (!n || !o) return;
        const i = /^TOC(\d)$/i.exec(e.dataset.style || ""),
          s = i ? +i[1] - 1 : null;
        let r = t[e.dataset.t] || 0;
        for (; r < n.length && null != s && n[r].lv !== s;) r++;
        (r >= n.length && (r = Math.min(t[e.dataset.t] || 0, n.length - 1)), (t[e.dataset.t] = r + 1), o.textContent !== n[r].pg && (o.textContent = n[r].pg));
      });
    }));
}
_weItems315 = (function (e) {
  return function (t, n) {
    const o = n.length,
      a = e.apply(this, arguments);
    return (t.dataset.newToc && t.dataset.pb && n.length > o && n[n.length - 1].toc && (n[n.length - 1].pb = !0), a);
  };
})(_weItems315);
const WE58_ROMAN = ["i", "ii", "iii", "iv", "v", "vi", "vii", "viii", "ix", "x", "xi", "xii", "xiii", "xiv", "xv", "xvi", "xvii", "xviii", "xix", "xx"];
function _we58Roman(e) {
  if (e <= 20) return WE58_ROMAN[e - 1];
  let t = "";
  return (
    [
      [1e3, "m"],
      [900, "cm"],
      [500, "d"],
      [400, "cd"],
      [100, "c"],
      [90, "xc"],
      [50, "l"],
      [40, "xl"],
      [10, "x"],
      [9, "ix"],
      [5, "v"],
      [4, "iv"],
      [1, "i"],
    ].forEach(function (n) {
      for (; e >= n[0];) ((t += n[1]), (e -= n[0]));
    }),
    t
  );
}
function _we58NoteKey(e) {
  return e.dataset.nk ? "new:" + e.dataset.nk : e.dataset.nt && e.dataset.fn ? e.dataset.nt + ":" + e.dataset.fn : "";
}
function _we58NotesNumber() {
  if (!we) return;
  let e = 0,
    t = 0;
  _weDoc()
    .querySelectorAll(".we-note")
    .forEach(function (n) {
      const o = "end" === n.dataset.nt;
      if (!n.dataset.nt) return;
      const a = o ? _we58Roman(++t) : String(++e),
        i = n.querySelector("sup");
      i && i.textContent !== a && (i.textContent = a);
      const s = (n.dataset.ntext || "").replace(/\s+/g, " ").trim();
      ((n.title = (o ? "Endnote " : "Footnote ") + a + (s ? ": " + s.slice(0, 160) : " (no words yet)")), n.setAttribute("aria-label", n.title));
    });
}
function we58Note(e) {
  if (!we) return;
  (_weMenusClose(), _weBack());
  const t = window.getSelection();
  if (!t.rangeCount || !_weDoc().contains(t.getRangeAt(0).commonAncestorContainer)) return void showToast("Put the cursor where the note's number should go.");
  const n = t.getRangeAt(0).cloneRange(),
    o = _weParaOf(n.endContainer);
  if (!o || o.classList.contains("we-lockp") || o.closest(".we-locked, .we-tbl-locked"))
    return void showToast("Put the cursor in your words, where the note's number should go.");
  (_weSnap("type"), n.collapse(!1), (we.n58 = (we.n58 || 0) + 1));
  const a = "n" + Date.now().toString(36) + we.n58,
    i = document.createElement("span");
  ((i.className = "we-atom we-note we58-note"),
    (i.contentEditable = "false"),
    (i.dataset.nt = "end" === e ? "end" : "foot"),
    (i.dataset.nk = a),
    (i.dataset.ntext = ""),
    (i.innerHTML = "<sup>" + ("end" === e ? "i" : "1") + "</sup>"),
    n.insertNode(i));
  const s = document.createRange();
  (s.setStartAfter(i), s.collapse(!0), t.removeAllRanges(), t.addRange(s), _weKeep(), _we58NotesNumber(), _weChanged(), we58NotesOpen("new:" + a));
}
function we58NotesOpen(e) {
  if (!we) return;
  let t = document.getElementById("we58NotesPane");
  if (!t) {
    ((t = document.createElement("aside")),
      (t.className = "we-side we58-notes"),
      (t.id = "we58NotesPane"),
      t.setAttribute("aria-label", "Footnotes and endnotes"),
      (t.innerHTML =
        '<div class="we-side-head"><b>Footnotes and endnotes</b><button type="button" class="modal-close" onclick="we58NotesClose()" aria-label="Close the notes">' +
        _we58Svg(WE58_IC.close) +
        '</button></div><div class="we-side-body" id="we58NotesList"></div>'));
    const e = document.getElementById("weNav");
    e.parentNode.insertBefore(t, e);
  }
  _we58NotesNumber();
  const n = Array.prototype.slice.call(_weDoc().querySelectorAll(".we-note[data-nt]")),
    o = function (e) {
      const t = _we58NoteKey(e),
        n = "end" === e.dataset.nt,
        o = (e.querySelector("sup") || e).textContent,
        a = (n ? "Endnote " : "Footnote ") + o;
      return (
        '<div class="we58-nrow" data-key="' +
        _weEsc(t) +
        '"><button type="button" class="we58-nnum" onclick="_we58NoteGo(\'' +
        _js(t) +
        '\')" aria-label="Go to the mark of ' +
        a +
        '" title="Go to its mark">' +
        _weEsc(o) +
        '</button><textarea class="we58-ntext" rows="2" aria-label="' +
        a +
        '" placeholder="The note\'s words" oninput="_we58NoteType(this)">' +
        _weEsc(e.dataset.ntext || "") +
        '</textarea><button type="button" class="we58-ndel" onclick="_we58NoteDel(\'' +
        _js(t) +
        '\')" aria-label="Take away ' +
        a +
        '" title="Take it away">' +
        _we58Svg('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>') +
        "</button></div>"
      );
    },
    a = n.filter(function (e) {
      return "end" !== e.dataset.nt;
    }),
    i = n.filter(function (e) {
      return "end" === e.dataset.nt;
    });
  if (
    ((document.getElementById("we58NotesList").innerHTML =
      '<div class="we58-nhead"><span>Footnotes</span><button type="button" class="btn btn-secondary we58-nadd" onclick="we58Note(\'foot\')">Add a footnote</button></div>' +
      (a.length ? a.map(o).join("") : '<p class="we58-nnone">No footnotes yet</p>') +
      '<div class="we58-nhead"><span>Endnotes</span><button type="button" class="btn btn-secondary we58-nadd" onclick="we58Note(\'end\')">Add an endnote</button></div>' +
      (i.length ? i.map(o).join("") : '<p class="we58-nnone">None yet. Endnotes are gathered at the end of the Word file.</p>')),
    (t.hidden = !1),
    document.getElementById("wordEd").classList.add("we58-notes-open"),
    t.querySelectorAll(".we58-ntext").forEach(_we58NoteFit),
    setTimeout(_weFit, 0),
    e)
  ) {
    const n = t.querySelector('.we58-nrow[data-key="' + e.replace(/"/g, "") + '"] textarea');
    n &&
      setTimeout(function () {
        (n.focus(), n.scrollIntoView({ block: "nearest" }));
      }, 60);
  }
}
function we58NotesClose() {
  const e = document.getElementById("we58NotesPane");
  (e && (e.hidden = !0), document.getElementById("wordEd").classList.remove("we58-notes-open"), setTimeout(_weFit, 0), _weFocusDoc());
}
_weAtomHtml = (function (e) {
  return function (t) {
    const n = e.apply(this, arguments);
    if ("note" !== t.k || !t.nt || null == t.fn) return n;
    const o = _weEsc(t.text || "");
    return n.replace(
      'class="we-atom we-note"',
      'class="we-atom we-note" data-nt="' + _weEsc(t.nt) + '" data-fn="' + _weEsc(t.fn) + '" data-ntext="' + o + '" data-ntext0="' + o + '"',
    );
  };
})(_weAtomHtml);
_we58AtomPlan = function (e) {
  if (e.dataset.m) return e.dataset.line ? { eq: e.dataset.m, line: 1 } : { eq: e.dataset.m };
  return e.classList.contains("we58-note") && e.dataset.nk ? { note: "end" === e.dataset.nt ? "end" : "foot", text: e.dataset.ntext || "" } : null;
};
_wePlan315 = (function (e) {
  return function (t) {
    const n = e.apply(this, arguments);
    if (!we) return n;
    const o = {};
    return (
      _weDoc()
        .querySelectorAll(".we-note[data-fn][data-nt]")
        .forEach(function (e) {
          null != e.dataset.ntext0 && e.dataset.ntext !== e.dataset.ntext0 && (o[e.dataset.nt + ":" + e.dataset.fn] = e.dataset.ntext || "");
        }),
      Object.keys(o).length && (t.notes = o),
      we.isNew || (t.tidy_notes = !0),
      n
    );
  };
})(_wePlan315);
_weRenumber = (function (e) {
  return function () {
    const t = e.apply(this, arguments);
    try {
      _we58NotesNumber();
    } catch (e) {}
    return t;
  };
})(_weRenumber);
let _we58NoteTimer = 0;
function _we58NoteFit(e) {
  ((e.style.height = "auto"), (e.style.height = Math.min(320, Math.max(60, e.scrollHeight + 2)) + "px"));
}
function _we58NoteType(e) {
  _we58NoteFit(e);
  const t = _we58NoteMark(e.closest(".we58-nrow").dataset.key);
  (t && (t.dataset.ntext = e.value.slice(0, 4e3)),
    clearTimeout(_we58NoteTimer),
    (_we58NoteTimer = setTimeout(function () {
      (_we58NotesNumber(), _weChanged());
    }, 250)));
}
function _we58NoteMark(e) {
  return Array.prototype.find.call(_weDoc().querySelectorAll(".we-note[data-nt]"), function (t) {
    return _we58NoteKey(t) === e;
  });
}
function _we58NoteGo(e) {
  const t = _we58NoteMark(e);
  if (!t) return;
  t.scrollIntoView({ block: "center" });
  const n = document.createRange();
  (n.setStartAfter(t), n.collapse(!0));
  const o = window.getSelection();
  (_weDoc().focus(), o.removeAllRanges(), o.addRange(n), _weKeep());
}
function _we58NoteDel(e) {
  const t = _we58NoteMark(e);
  t && (_weSnap("delete"), t.remove(), _weNormalize(), _we58NotesNumber(), _weChanged(), we58NotesOpen());
}

document.addEventListener(
  "click",
  function (e) {
    const t = e.target.closest && e.target.closest("#weDoc .we-note[data-nt]");
    t && we && (e.preventDefault(), e.stopPropagation(), we58NotesOpen(_we58NoteKey(t)));
  },
  !0,
);

WE58_KEYS.push(
  [
    "Alt+F",
    "Insert a footnote",
    function (e) {
      return e.altKey && !e.shiftKey && "KeyF" === e.code;
    },
    function () {
      we58Note("foot");
    },
  ],
  [
    "Alt+D",
    "Insert an endnote",
    function (e) {
      return e.altKey && !e.shiftKey && "KeyD" === e.code;
    },
    function () {
      we58Note("end");
    },
  ],
);
const WE58_CST = {
    apa: { name: "APA 7", head: "References", num: !1 },
    harvard: { name: "Harvard", head: "Reference list", num: !1 },
    mla: { name: "MLA 9", head: "Works Cited", num: !1 },
    chicago: { name: "Chicago (author-date)", head: "References", num: !1 },
    ieee: { name: "IEEE", head: "References", num: !0 },
    vancouver: { name: "Vancouver", head: "References", num: !0 },
  },
  WE58_SKIND = [
    ["book", "Book"],
    ["chapter", "Chapter in a book"],
    ["article", "Journal article"],
    ["web", "Web page"],
    ["report", "Report"],
    ["thesis", "Thesis or dissertation"],
  ],
  WE58_DEG = [
    ["phd", "Doctoral (PhD)"],
    ["masters", "Master's"],
    ["bachelors", "Bachelor's"],
  ],
  WE58_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  WE58_MLA_MON = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "June", "July", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."],
  WE58_IEEE_MON = ["Jan.", "Feb.", "Mar.", "Apr.", "May", "Jun.", "Jul.", "Aug.", "Sept.", "Oct.", "Nov.", "Dec."],
  WE58_NLM_MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  WE58_SMALL = new Set(
    "a an the and but or nor for so yet as at by in of off on per to up via vs with from into onto over upon than versus about above after along around before near past among amongst amid between through throughout during without within against across behind below beneath beside besides beyond despite except inside outside toward towards under underneath unlike".split(
      " ",
    ),
  );
function _we58Clean(e) {
  return String(null == e ? "" : e)
    .replace(/[*\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function _we58Ini(e, t) {
  const n = [];
  return (
    _we58Clean(e)
      .split(" ")
      .forEach(function (e) {
        if (!e || /^[a-zà-ɏ]/.test(e)) return;
        const t = e.replace(/\./g, "");
        /^(?:[A-ZÀ-ɏ]\.?){2,3}$/.test(e) && t === t.toUpperCase()
          ? t.split("").forEach(function (e) {
              n.push(e + ".");
            })
          : n.push(
              e
                .split("-")
                .filter(Boolean)
                .map(function (e) {
                  return e.charAt(0).toUpperCase() + ".";
                })
                .join("-"),
            );
      }),
    n.join(t ? "" : " ")
  );
}
function _we58Fam(e) {
  return e.o ? _we58Clean(e.o) : _we58Clean(e.f) || _we58Clean(e.g);
}
function _we58Name(e, t) {
  if (e.o) return _we58Clean(e.o);
  const n = _we58Clean(e.f),
    o = _we58Clean(e.g);
  if (!n) return o;
  let a;
  switch (t) {
    case "apa":
      return ((a = _we58Ini(o)), n + (a ? ", " + a : ""));
    case "harvard":
      return ((a = _we58Ini(o, !0)), n + (a ? ", " + a : ""));
    case "inv":
      return n + (o ? ", " + o : "");
    case "full":
      return (o ? o + " " : "") + n;
    case "ieee":
    case "apaed":
      return ((a = _we58Ini(o)), (a ? a + " " : "") + n);
    case "van":
      return ((a = _we58Ini(o).replace(/[.\s-]/g, "")), n + (a ? " " + a : ""));
  }
  return n;
}
function _we58Au(e) {
  return (e.au || []).filter(function (e) {
    return e && (_we58Clean(e.o) || _we58Clean(e.f) || _we58Clean(e.g));
  });
}
function _we58Join(e, t) {
  return e.length < 2 ? e.join("") : 2 === e.length ? e[0] + t + e[1] : e.slice(0, -1).join(", ") + "," + t + e[e.length - 1];
}
function _we58TC(e) {
  const t = _we58Clean(e).split(" "),
    n = [];
  return (
    t.forEach(function (e, o) {
      const a = e.replace(/^[“”"'‘’()[\]]+|[“”"'‘’()[\].,;:!?]+$/g, ""),
        i = 0 === o || (n.length && /[:?!—]$/.test(n[n.length - 1])),
        s = o === t.length - 1;
      !a || /\d/.test(a) || /[A-ZÀ-ɏ]/.test(a.slice(1)) || /^(http|www)/.test(a)
        ? n.push(e)
        : !WE58_SMALL.has(a.toLowerCase()) || i || s
          ? n.push(
              e.replace(
                a,
                a
                  .split("-")
                  .map(function (e) {
                    return e.charAt(0).toUpperCase() + e.slice(1);
                  })
                  .join("-"),
              ),
            )
          : n.push(e.replace(a, a.toLowerCase()));
    }),
    n.join(" ")
  );
}
function _we58Dot(e) {
  return !(e = String(e || "").replace(/\s+$/, "")) || /[.?!]$/.test(e.replace(/[*”’"]+$/, "")) ? e : e + ".";
}
function _we58NoDot(e) {
  return String(e || "")
    .replace(/\s+$/, "")
    .replace(/\.+$/, "");
}
function _we58It(e) {
  return (e = _we58NoDot(_we58Clean(e))) ? "*" + e + "*" : "";
}
function _we58ItDot(e) {
  return (e = _we58NoDot(_we58Clean(e))) ? "*" + e + "*" + (/[?!]$/.test(e) ? "" : ".") : "";
}
function _we58Short(e, t) {
  const n = _we58Clean(e)
    .split(/[:?!]|\.\s/)[0]
    .split(" ")
    .slice(0, t || 4);
  for (
    ;
    n.length > 1 &&
    (WE58_SMALL.has(n[n.length - 1].toLowerCase().replace(/[^a-zà-ɏ]/g, "")) ||
      /^(do|does|did|is|are|was|were|be|been|has|have|had|can|could|will|would|should|may|might|must)$/i.test(n[n.length - 1].replace(/[^A-Za-z]/g, "")));
  )
    n.pop();
  return n.join(" ").replace(/[.:;,?!]+$/, "");
}
function _we58SortT(e) {
  return _we58Clean(e)
    .toLowerCase()
    .replace(/^(a|an|the)\s+/, "");
}
function _we58Range(e) {
  return _we58Clean(e).replace(/\s*[-–—]\s*/g, "–");
}
function _we58MlaRange(e) {
  const t = /^(\d+)\s*[-–—]\s*(\d+)$/.exec(_we58Clean(e));
  if (!t) return _we58Range(e);
  const n = t[1],
    o = t[2];
  if (Number(n) < 100 || n.length !== o.length) return n + "–" + o;
  let a = 0;
  for (; a < n.length - 2 && n[a] === o[a];) a++;
  return n + "–" + o.slice(a);
}
function _we58ChiRange(e) {
  const t = /^(\d+)\s*[-–—]\s*(\d+)$/.exec(_we58Clean(e));
  if (!t) return _we58Range(e);
  const n = t[1],
    o = t[2],
    a = Number(n);
  if (a < 100 || n.length !== o.length || a % 100 == 0) return n + "–" + o;
  let i = 0;
  const s = a % 100 < 10 ? 1 : 2;
  for (; i < n.length - s && n[i] === o[i];) i++;
  return n + "–" + o.slice(i);
}
function _we58NlmRange(e) {
  const t = /^(\d+)\s*[-–—]\s*(\d+)$/.exec(_we58Clean(e));
  if (!t) return _we58Clean(e).replace(/[–—]/g, "-");
  const n = t[1],
    o = t[2];
  if (n.length !== o.length || n === o) return n + "-" + o;
  let a = 0;
  for (; a < n.length - 1 && n[a] === o[a];) a++;
  return n + "-" + o.slice(a);
}
function _we58Ord(e) {
  if (!(e = _we58Clean(e).replace(/\s*(?:ed(?:ition|n)?\.?)$/i, "")) || /^1(st)?$/i.test(e)) return "";
  const t = /^(\d+)(?:st|nd|rd|th)?$/i.exec(e);
  if (!t) return e;
  const n = Number(t[1]),
    o = n % 100;
  return n + (o >= 11 && o <= 13 ? "th" : ["th", "st", "nd", "rd"][n % 10] || "th");
}
function _we58DoiOf(e) {
  return _we58Clean(e).replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, "");
}
function _we58Url(e) {
  return _we58Clean(e).replace(/\s/g, "");
}
function _we58DateParts(e) {
  const t = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(e || ""));
  return t ? { y: Number(t[1]), m: Number(t[2]), d: Number(t[3]) } : null;
}
function _we58When(e, t) {
  const n = _we58DateParts(e);
  return !n || n.m < 1 || n.m > 12
    ? ""
    : "harvard" === t
      ? n.d + " " + WE58_MONTHS[n.m - 1] + " " + n.y
      : "mla" === t
        ? n.d + " " + WE58_MLA_MON[n.m - 1] + " " + n.y
        : "ieee" === t
          ? WE58_IEEE_MON[n.m - 1] + " " + n.d + ", " + n.y
          : "nlm" === t
            ? n.y + " " + WE58_NLM_MON[n.m - 1] + " " + n.d
            : WE58_MONTHS[n.m - 1] + " " + n.d + ", " + n.y;
}
const WE58_APA_SMALL = new Set("a an the and but or nor for so yet as at by in of off on per to up via vs".split(" "));
function _we58TCapa(e) {
  const t = _we58Clean(e).split(" ");
  return t
    .map(function (e, n) {
      const o = e.replace(/^[“”"'‘’()[\]]+|[“”"'‘’()[\].,;:!?]+$/g, "");
      if (!o || /\d/.test(o) || /[A-ZÀ-ɏ]/.test(o.slice(1))) return e;
      return !(0 === n || /[:?!—]$/.test(t[n - 1])) && WE58_APA_SMALL.has(o.toLowerCase())
        ? e.replace(o, o.toLowerCase())
        : e.replace(
            o,
            o
              .split("-")
              .map(function (e) {
                return e.charAt(0).toUpperCase() + e.slice(1);
              })
              .join("-"),
          );
    })
    .join(" ");
}
function _we58Today() {
  const e = new Date();
  return e.getFullYear() + "-" + String(e.getMonth() + 1).padStart(2, "0") + "-" + String(e.getDate()).padStart(2, "0");
}
function _we58MlaPub(e) {
  return _we58Clean(e)
    .replace(/\bUniversity\b/g, "U")
    .replace(/\bPress\b/g, "P");
}
function _we58Deg(e, t) {
  const n = e.deg || "phd",
    o = WE58_DEG.some(function (e) {
      return e[0] === n;
    })
      ? ""
      : _we58Clean(n);
  if (o) return o;
  const a = {
    apa: { phd: "Doctoral dissertation", masters: "Master’s thesis", bachelors: "Bachelor’s thesis" },
    harvard: { phd: "PhD thesis", masters: "Master’s thesis", bachelors: "Bachelor’s thesis" },
    mla: { phd: "PhD dissertation", masters: "Master’s thesis", bachelors: "Bachelor’s thesis" },
    chicago: { phd: "PhD diss.", masters: "Master’s thesis", bachelors: "Bachelor’s thesis" },
    ieee: { phd: "Ph.D. dissertation", masters: "M.S. thesis", bachelors: "B.S. thesis" },
    vancouver: { phd: "dissertation", masters: "master’s thesis", bachelors: "bachelor’s thesis" },
  };
  return (a[t] || a.apa)[n];
}
function _we58Rno(e, t) {
  return /\b(report|rep\.|paper|bulletin|series|no\.)/i.test(e) ? e : t + e;
}
function _we58MlaSelf(e) {
  const t = _we58Au(e),
    n = 1 === t.length && t[0].o ? _we58Clean(t[0].o).toLowerCase() : "";
  if (!n) return !1;
  const o = _we58Clean(e.pub).toLowerCase(),
    a = _we58Clean(e.cont).toLowerCase();
  return ("report" === e.type && (!o || o === n)) || ("web" === e.type && (a === n || o === n));
}
function _we58Ctx(e, t, n) {
  const o = WE58_CST[e] ? e : "apa",
    a = { style: o, by: {}, nums: {} },
    i = "apa" === o ? " & " : " and ";
  t.forEach(function (e) {
    const t = _we58Au(e).map(_we58Fam);
    let n = "";
    (1 === t.length
      ? (n = t[0])
      : 2 === t.length
        ? (n = t[0] + i + t[1])
        : 3 === t.length && "harvard" === o
          ? (n = t[0] + ", " + t[1] + " and " + t[2])
          : t.length >= 3 && (n = t[0] + " et al."),
      "mla" === o && _we58MlaSelf(e) && (n = ""),
      (a.by[e.id] = { names: n, narr: n.replace(" & ", " and "), year: _we58Clean(e.year) }));
  });
  const s = {};
  if (
    (t.forEach(function (e) {
      const t = _we58Au(e)[0];
      t && !t.o && t.f && (s[_we58Clean(t.f).toLowerCase()] = s[_we58Clean(t.f).toLowerCase()] || new Set()).add(_we58Ini(t.g));
    }),
    t.forEach(function (e) {
      const t = _we58Au(e)[0];
      if (!t || t.o || !t.f || (s[_we58Clean(t.f).toLowerCase()] || new Set()).size < 2) return;
      const n = _we58Ini(t.g);
      if (!n) return;
      const i = a.by[e.id],
        r = ("mla" === o ? n.split(" ")[0] : n) + " ";
      if ("harvard" === o && 1 === _we58Au(e).length) {
        const e = _we58Ini(t.g, !0);
        return ((i.names = i.names + ", " + e), void (i.narr = e + " " + i.narr));
      }
      ((i.names = r + i.names), (i.narr = r + i.narr));
    }),
    "apa" === o || "chicago" === o)
  ) {
    const e = {};
    (t.forEach(function (t) {
      const n = a.by[t.id];
      _we58Au(t).length >= 3 && / et al\.$/.test(n.names) && (e[n.names + "#" + n.year] = e[n.names + "#" + n.year] || []).push(t);
    }),
      Object.keys(e).forEach(function (t) {
        const n = e[t],
          i = function (e) {
            return _we58Au(e).map(function (e) {
              return _we58Fam(e).toLowerCase();
            });
          };
        n.length < 2 ||
          new Set(
            n.map(function (e) {
              return i(e).join(";");
            }),
          ).size < 2 ||
          n.forEach(function (e) {
            const t = i(e),
              s = _we58Au(e).map(_we58Fam),
              r = a.by[e.id];
            let l = 1;
            for (
              ;
              l < t.length &&
              n.filter(function (e) {
                return i(e).slice(0, l).join(";") === t.slice(0, l).join(";");
              }).length > 1;
            )
              l++;
            const c = r.names.slice(0, r.names.length - (s[0] + " et al.").length);
            l < s.length
              ? ((r.names = c + s.slice(0, l).join(", ") + ", et al."), (r.narr = r.names))
              : ((r.names = c + s.slice(0, -1).join(", ") + ("apa" === o ? ", & " : ", and ") + s[s.length - 1]),
                (r.narr = c + s.slice(0, -1).join(", ") + ", and " + s[s.length - 1]));
          });
      }));
  }
  if ("apa" === o || "harvard" === o || "chicago" === o) {
    const e = {};
    (t.forEach(function (t) {
      const n = _we58Au(t);
      let i = n.length
        ? n
            .map(function (e) {
              return e.o ? "o:" + _we58Clean(e.o).toLowerCase() : _we58Clean(e.f).toLowerCase() + "|" + _we58Ini(e.g);
            })
            .join(";")
        : "t:" + _we58SortT(t.title);
      "harvard" === o && n.length >= 4 && (i = "etal:" + a.by[t.id].names.toLowerCase());
      const s = i + "#" + _we58Clean(t.year);
      (e[s] = e[s] || []).push(t);
    }),
      Object.keys(e).forEach(function (t) {
        const n = e[t];
        n.length < 2 ||
          (n.sort(function (e, t) {
            const n = _we58SortKey(e),
              o = _we58SortKey(t);
            return n < o ? -1 : n > o ? 1 : 0;
          }),
          n.forEach(function (e, t) {
            a.by[e.id].letter = "abcdefghijklmnopqrstuvwxyz"[t] || String(t + 1);
          }));
      }));
  }
  if (
    (t.forEach(function (e) {
      const t = a.by[e.id],
        n = t.letter || "";
      t.yd = t.year ? t.year + n : "harvard" === o ? "no date" + (n ? " " + n : "") : "n.d." + (n ? "-" + n : "");
    }),
    "mla" === o)
  ) {
    const e = {};
    (t.forEach(function (t) {
      const n = a.by[t.id].names;
      n && (e[n] = (e[n] || 0) + 1);
    }),
      t.forEach(function (t) {
        const n = a.by[t.id];
        n.names && e[n.names] > 1 && (n.short = !0);
      }));
  }
  return (
    (n || []).forEach(function (e, t) {
      a.nums[e] = t + 1;
    }),
    a
  );
}
function _we58Ref(e, t) {
  const n = t.style,
    o = t.by[e.id] || { yd: _we58Clean(e.year) || "n.d." },
    a = _we58Au(e),
    i = e.type || "book",
    s = _we58Clean(e.title) || "Untitled",
    r = _we58Clean(e.cont),
    l = _we58Clean(e.pub),
    c = _we58Clean(e.place),
    u = _we58Clean(e.vol),
    d = _we58Clean(e.iss),
    w = _we58Clean(e.pages),
    p = _we58Ord(e.edn),
    h = _we58Clean(e.rno),
    f = _we58Clean(e.inst),
    m = _we58DoiOf(e.doi),
    g = _we58Url(e.url),
    b = _we58Clean(e.year),
    y = m ? "https://doi.org/" + m : "",
    _ = (e.ed || []).filter(function (e) {
      return e && (_we58Clean(e.o) || _we58Clean(e.f));
    }),
    v = 1 === a.length && a[0].o ? _we58Clean(a[0].o) : "",
    S = function (e) {
      return e && v && e.toLowerCase() === v.toLowerCase();
    };
  let k = "";
  if ("apa" === n) {
    const t = y ? " " + y : g ? " " + g : "";
    let n = "";
    if (a.length) {
      const e = a.map(function (e) {
        return _we58Name(e, "apa");
      });
      n = e.length >= 21 ? e.slice(0, 19).join(", ") + "," + e[e.length - 1] : 1 === e.length ? e[0] : e.slice(0, -1).join(", ") + ", & " + e[e.length - 1];
    }
    const c = "(" + o.yd + ").",
      v = function (e) {
        return e ? " (" + e + ")" : "";
      },
      E = function () {
        if (!_.length) return "";
        const e = _.map(function (e) {
          return _we58Name(e, "apaed");
        });
        return (
          (1 === e.length ? e[0] : 2 === e.length ? e[0] + " & " + e[1] : e.slice(0, -1).join(", ") + ", & " + e[e.length - 1]) +
          (e.length > 1 ? " (Eds.), " : " (Ed.), ")
        );
      };
    let C, M;
    if ("article" === i)
      ((C = _we58Dot(s)), (M = r ? " *" + r + "*" + (u ? ", *" + u + "*" : "") + (d ? "(" + d + ")" : "") + (w ? ", " + _we58Range(w) : "") + "." : ""));
    else if ("chapter" === i) {
      C = _we58Dot(s);
      const e = [p ? p + " ed." : "", w ? "pp. " + _we58Range(w) : ""].filter(Boolean).join(", ");
      M = " In " + E() + (r ? _we58It(r) : "") + v(e) + "." + (l ? " " + _we58Dot(l) : "");
    } else if ("web" === i) ((C = _we58ItDot(s)), (M = r && !S(r) ? " " + _we58Dot(r) : ""));
    else if ("report" === i) ((C = _we58It(s) + v(h ? _we58Rno(h, "Report No. ") : "") + "."), (M = l && !S(l) ? " " + _we58Dot(l) : ""));
    else if ("thesis" === i) {
      const t = _we58Deg(e, "apa");
      ((C = _we58It(s) + (g || m ? " [" + t + (f ? ", " + f : "") + "]." : " [Unpublished " + t.charAt(0).toLowerCase() + t.slice(1) + "].")),
        (M = g || m || !f ? "" : " " + _we58Dot(f)));
    } else ((C = _we58It(s) + v(p ? p + " ed." : "") + "."), (M = l && !S(l) ? " " + _we58Dot(l) : ""));
    let x = t;
    ("web" === i && !b && e.acc && g && !m && (x = " Retrieved " + _we58When(e.acc, "apa") + ", from " + g),
      (k = n ? _we58Dot(n) + " " + c + " " + C + M + x : C + " " + c + M + x));
  } else if ("harvard" === n) {
    let t = "";
    if (a.length) {
      const e = a.map(function (e) {
        return _we58Name(e, "harvard");
      });
      t = e.length > 10 ? e[0] + " et al." : 1 === e.length ? e[0] : e.slice(0, -1).join(", ") + " and " + e[e.length - 1];
    }
    const n = "(" + o.yd + ")",
      m = e.acc || e.added || _we58Today(),
      b = y
        ? " Available at: " + y + " (Accessed: " + _we58When(m, "harvard") + ")."
        : g
          ? " Available at: " + g + " (Accessed: " + _we58When(m, "harvard") + ")."
          : "",
      v = function () {
        if (!_.length) return "";
        const e = _.map(function (e) {
          return _we58Name(e, "harvard");
        });
        return (1 === e.length ? e[0] : e.slice(0, -1).join(", ") + " and " + e[e.length - 1]) + (e.length > 1 ? " (eds) " : " (ed.) ");
      };
    let E, C;
    ("article" === i
      ? ((E = "‘" + _we58NoDot(s) + "’,"),
        (C = r
          ? " *" + r + "*" + (u ? ", " + u : "") + (u && d ? "(" + d + ")" : "") + (w ? ", " + (/[–-]/.test(w) ? "pp. " : "p. ") + _we58Range(w) : "") + "."
          : ""),
        r || (E = E.replace(/,$/, ".")))
      : "chapter" === i
        ? ((E = "‘" + _we58NoDot(s) + "’,"),
          (C =
            " in " +
            v() +
            (r ? _we58ItDot(r) : "") +
            (p ? " " + p + " edn." : "") +
            (l ? " " + (c ? c + ": " : "") + l + (w ? ", pp. " + _we58Range(w) : "") + "." : w ? " pp. " + _we58Range(w) + "." : "")))
        : "thesis" === i
          ? ((E = _we58ItDot(s)), (C = " " + _we58Dot(_we58Deg(e, "harvard")) + (f ? " " + _we58Dot(f) : "")))
          : "report" === i
            ? ((E = _we58ItDot(s)),
              (C = (h ? " " + _we58Dot(_we58Rno(h, "Report ")) : "") + (!l || (S(l) && !c) ? "" : " " + _we58Dot((c ? c + ": " : "") + l))))
            : "web" === i
              ? ((E = _we58ItDot(s)), (C = ""))
              : ((E = _we58ItDot(s)), (C = (p ? " " + p + " edn." : "") + (l ? " " + _we58Dot((c ? c + ": " : "") + l) : ""))),
      (k = t ? t + " " + n + " " + E + C + b : E.replace(/[.,]$/, "") + " " + n + C + b));
  } else if ("mla" === n) {
    let t = "";
    1 === a.length
      ? (t = _we58Name(a[0], "inv"))
      : 2 === a.length
        ? (t = _we58Name(a[0], "inv") + ", and " + _we58Name(a[1], "full"))
        : a.length > 2 && (t = _we58Name(a[0], "inv") + ", et al.");
    const n = _we58TC(s),
      o = y || (g ? g.replace(/^https?:\/\//i, "") : ""),
      c = function (e) {
        return (e = e.filter(Boolean)).length ? " " + e.join(", ") + "." : "";
      },
      m = function () {
        if (!_.length) return "";
        const e = _.map(function (e) {
          return _we58Name(e, "full");
        });
        return "edited by " + (1 === e.length ? e[0] : 2 === e.length ? e[0] + " and " + e[1] : e[0] + " et al.");
      };
    let E, C;
    ("article" === i
      ? ((E = "“" + _we58Dot(n) + "”"),
        (C = c([
          r ? "*" + _we58TC(r) + "*" : "",
          u ? "vol. " + u : "",
          d ? "no. " + d : "",
          b,
          w ? (/[–-]/.test(w) ? "pp. " : "p. ") + _we58MlaRange(w) : "",
          o,
        ])))
      : "chapter" === i
        ? ((E = "“" + _we58Dot(n) + "”"),
          (C = c([
            r ? "*" + _we58TC(r) + "*" : "",
            m(),
            p ? p + " ed." : "",
            l ? _we58MlaPub(l) : "",
            b,
            w ? (/[–-]/.test(w) ? "pp. " : "p. ") + _we58MlaRange(w) : "",
            o,
          ])))
        : "web" === i
          ? ((E = "“" + _we58Dot(n) + "”"),
            (C =
              c([r ? "*" + _we58TC(r) + "*" : "", l && l !== r ? _we58MlaPub(l) : "", b, o]) +
              (!b && e.acc ? " Accessed " + _we58When(e.acc, "mla") + "." : "")))
          : "thesis" === i
            ? ((E = _we58ItDot(n)),
              (C = (b ? " " + b + "." : "") + " " + [f ? _we58MlaPub(f) : "", _we58Deg(e, "mla")].filter(Boolean).join(", ") + "." + (o ? " " + o + "." : "")))
            : "report" === i
              ? ((E = _we58ItDot(n)), (C = c([h ? _we58Rno(h, "Report no. ") : "", l && !S(l) ? _we58MlaPub(l) : v ? _we58MlaPub(v) : "", b, o])))
              : ((E = _we58ItDot(n)), (C = c([p ? p + " ed." : "", l ? _we58MlaPub(l) : "", b, o]))),
      _we58MlaSelf(e) && (t = ""),
      (k = (t ? _we58Dot(t) + " " : "") + E + C));
  } else if ("chicago" === n) {
    let t = "";
    const n = a.map(function (e) {
      return _we58Name(e, "full");
    });
    1 === a.length
      ? (t = _we58Name(a[0], "inv"))
      : 2 === a.length
        ? (t = _we58Name(a[0], "inv") + ", and " + n[1])
        : a.length > 6
          ? (t = _we58Name(a[0], "inv") + ", " + n.slice(1, 3).join(", ") + ", et al.")
          : a.length > 2 && (t = _we58Name(a[0], "inv") + ", " + n.slice(1, -1).join(", ") + ", and " + n[n.length - 1]);
    const m = _we58TC(s),
      v = y ? " " + y + "." : g ? " " + g + "." : "",
      E = function () {
        return (c ? c + ": " : "") + l;
      },
      C = function () {
        if (!_.length) return "";
        const e = _.map(function (e) {
          return _we58Name(e, "full");
        });
        return ", edited by " + (1 === e.length ? e[0] : 2 === e.length ? e[0] + " and " + e[1] : e.slice(0, -1).join(", ") + ", and " + e[e.length - 1]);
      };
    let M, x;
    ("article" === i
      ? ((M = "“" + _we58Dot(m) + "”"),
        (x = r
          ? " *" +
            _we58TC(r) +
            "*" +
            (u ? " " + u : "") +
            (d ? (u ? " (" + d + ")" : " no. " + d) : "") +
            (w ? (u || d ? ": " : ", ") + _we58ChiRange(w) : "") +
            "."
          : ""))
      : "chapter" === i
        ? ((M = "“" + _we58Dot(m) + "”"),
          (x =
            " In " +
            (r ? "*" + _we58TC(r) + "*" : "") +
            C() +
            (w ? ", " + _we58ChiRange(w) : "") +
            "." +
            (p ? " " + p + " ed." : "") +
            (l ? " " + _we58Dot(E()) : "")))
        : "web" === i
          ? ((M = "“" + _we58Dot(m) + "”"), (x = (r && !S(r) ? " " + _we58Dot(r) : "") + (!b && e.acc ? " Accessed " + _we58When(e.acc, "chicago") + "." : "")))
          : "thesis" === i
            ? ((M = "“" + _we58Dot(m) + "”"), (x = " " + _we58Dot([_we58Deg(e, "chicago"), f].filter(Boolean).join(", "))))
            : "report" === i
              ? ((M = _we58ItDot(m)), (x = (h ? " " + _we58Dot(_we58Rno(h, "Report ")) : "") + ((l && !S(l)) || (c && l) ? " " + _we58Dot(E()) : "")))
              : ((M = _we58ItDot(m)), (x = (p ? " " + p + " ed." : "") + (l ? " " + _we58Dot(E()) : ""))),
      (k = t ? _we58Dot(t) + " " + _we58Dot(o.yd) + " " + M + x + v : M + " " + _we58Dot(o.yd) + x + v));
  } else if ("ieee" === n) {
    const t = a.map(function (e) {
        return _we58Name(e, "ieee");
      }),
      n = t.length > 6 ? t[0] + " *et al.*" : t.length > 2 ? t.slice(0, -1).join(", ") + ", and " + t[t.length - 1] : t.join(" and "),
      o = _we58NoDot(s),
      y = /[?!]$/.test(o) ? "“" + o + "”" : "“" + o + ",”",
      v = (c ? c + ": " : "") + l,
      S = b || "n.d.",
      E = m ? ", doi: " + m + "." : g ? ". [Online]. Available: " + g : ".",
      C = w ? (/[–-]/.test(w) ? "pp. " : "p. ") + _we58Range(w) : "";
    if ("web" === i) {
      const t = e.acc || e.added;
      k =
        (n ? _we58Dot(n) + " " : "") +
        "“" +
        _we58Dot(o) +
        "” " +
        (r ? _we58Dot(r) + " " : "") +
        (t ? "Accessed: " + _we58When(t, "ieee") + ". " : "") +
        (g ? "[Online]. Available: " + g : "");
    } else if ("book" === i) {
      k =
        (n ? n + ", " : "") +
        ("*" + o + "*" + (p ? ", " + p + " ed." : ".")) +
        " " +
        [v, S].filter(Boolean).join(", ") +
        (m ? ". doi: " + m + "." : g ? ". [Online]. Available: " + g : ".");
    } else if ("chapter" === i) {
      let e = "in " + (r ? "*" + _we58NoDot(r) + "*" : "") + (p ? ", " + p + " ed." : "");
      if (_.length) {
        const t = _.map(function (e) {
          return _we58Name(e, "ieee");
        });
        e += ", " + (t.length > 2 ? t.slice(0, -1).join(", ") + ", and " + t[t.length - 1] : t.join(" and ")) + ", " + (t.length > 1 ? "Eds." : "Ed.");
      }
      ((e = /\.$/.test(e) ? e + " " : e + ". "),
        (k = (n ? n + ", " : "") + y + " " + e + [v, S, C].filter(Boolean).join(", ") + (m ? ", doi: " + m + "." : g ? ". [Online]. Available: " + g : ".")));
    } else {
      let t;
      ((t =
        "article" === i
          ? [r ? "*" + r + "*" : "", u ? "vol. " + u : "", d ? "no. " + d : "", C, S]
          : "thesis" === i
            ? [_we58Deg(e, "ieee"), f, c, S]
            : [l, c, h ? _we58Rno(h, "Rep. ") : "", S]),
        (t = t.filter(Boolean)),
        (k = (n ? n + ", " : "") + y + (t.length ? " " + t.join(", ") : "").replace(/,$/, "") + E));
    }
  } else {
    const t = a.map(function (e) {
        return _we58Name(e, "van");
      }),
      n = t.length ? (t.length > 6 ? t.slice(0, 6).join(", ") + ", et al." : t.join(", ") + ".") : "",
      o = b || "[date unknown]",
      y = _we58NoDot(s),
      v = !(!g || m),
      S = function (e, t) {
        return (c ? c + ": " : "") + (e || t || "");
      },
      E = e.acc || e.added ? " [cited " + _we58When(e.acc || e.added, "nlm") + "]" : "",
      C = m ? " doi:" + m : g ? " Available from: " + g : "";
    if ("article" === i)
      k =
        n +
        " " +
        _we58Dot(y) +
        " " +
        (r ? _we58Dot(r) + " " : "") +
        o +
        (u ? ";" + u : "") +
        (d ? "(" + d + ")" : "") +
        (w ? ":" + _we58NlmRange(w) : "") +
        "." +
        C;
    else if ("chapter" === i) {
      const e = _.map(function (e) {
        return _we58Name(e, "van");
      });
      k =
        n +
        " " +
        _we58Dot(y) +
        " In: " +
        (e.length ? (e.length > 6 ? e.slice(0, 6).join(", ") + ", et al." : e.join(", ")) + ", " + (e.length > 1 ? "editors" : "editor") + ". " : "") +
        (r ? _we58Dot(_we58NoDot(r)) + " " : "") +
        (p ? p + " ed. " : "") +
        (l || c ? S(l) + "; " : "") +
        o +
        "." +
        (w ? " p. " + _we58NlmRange(w) + "." : "") +
        C;
    } else if ("web" === i)
      k = (n ? n + " " : "") + y + " [Internet]. " + (l || r || c ? S(l, r) + "; " : "") + o + E + "." + (g ? " Available from: " + g : "");
    else if ("thesis" === i) {
      k = n + " " + y + " [" + _we58Deg(e, "vancouver") + (v ? " on the Internet" : "") + "]. " + (f || c ? S(f) + "; " : "") + o + (v ? E : "") + "." + C;
    } else
      k =
        "report" === i
          ? n +
            " " +
            y +
            (v ? " [Internet]" : "") +
            ". " +
            (l || c ? S(l) + "; " : "") +
            o +
            (v ? E : "") +
            "." +
            (h ? " " + _we58Dot(_we58Rno(h, "Report No.: ")) : "") +
            C
          : n + " " + _we58Dot(y) + " " + (p ? p + " ed. " : "") + (l || c ? S(l) + "; " : "") + o + "." + C;
  }
  return k
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:])/g, "$1")
    .replace(/\.\.(?!\.)/g, ".")
    .replace(/\u0002/g, " . . . ")
    .trim();
}
function _we58CiteText(e, t, n, o, a) {
  const i = o.style,
    s = {};
  if (
    (a.forEach(function (e) {
      s[e.id] = e;
    }),
    !(e = e.filter(function (e) {
      return s[e];
    })).length)
  )
    return "(source not found)";
  t = _we58Clean(t);
  const r = function (e) {
    if (!t) return "";
    const n = /[–\-,]/.test(t);
    return "chicago" === i ? e + _we58ChiRange(t) : "mla" === i ? " " + _we58MlaRange(t) : e + (/^\D/.test(t) ? t : (n ? "pp. " : "p. ") + _we58Range(t));
  };
  if (WE58_CST[i].num) {
    const a = e
      .map(function (e) {
        return o.nums[e] || 0;
      })
      .filter(Boolean)
      .sort(function (e, t) {
        return e - t;
      });
    let r;
    if ("ieee" === i) {
      const e = [];
      a.forEach(function (t) {
        e.length && t === e[e.length - 1][1] + 1 ? (e[e.length - 1][1] = t) : e.push([t, t]);
      });
      const n = [];
      (e.forEach(function (e) {
        e[0] === e[1] ? n.push("[" + e[0] + "]") : e[1] === e[0] + 1 ? n.push("[" + e[0] + "]", "[" + e[1] + "]") : n.push("[" + e[0] + "]–[" + e[1] + "]");
      }),
        (r = 1 === a.length && t ? "[" + a[0] + ", " + (/^\D/.test(t) ? t : (/[–\-,]/.test(t) ? "pp. " : "p. ") + _we58Range(t)) + "]" : n.join(", ")));
    } else {
      const e = [];
      a.forEach(function (t) {
        e.length && t === e[e.length - 1][1] + 1 ? (e[e.length - 1][1] = t) : e.push([t, t]);
      });
      const n = [];
      (e.forEach(function (e) {
        e[0] === e[1] ? n.push(String(e[0])) : e[1] === e[0] + 1 ? n.push(e[0], e[1]) : n.push(e[0] + "–" + e[1]);
      }),
        (r = "(" + n.join(",") + (1 === a.length && t ? " p. " + _we58Range(t) : "") + ")"));
    }
    if ((a.length || (r = "ieee" === i ? "[?]" : "(?)"), n && 1 === e.length)) {
      return ((o.by[e[0]] && o.by[e[0]].narr) || _we58Short(s[e[0]].title)) + " " + r;
    }
    return r;
  }
  const l = function (e, t, n) {
    const a = s[e],
      l = o.by[e],
      c = n ? l.narr : l.names;
    let u = c;
    if (u)
      "mla" === i &&
        l.short &&
        (u +=
          ", " +
          ("article" === a.type || "chapter" === a.type || "web" === a.type
            ? "“" + _we58TC(_we58Short(a.title, 3)) + "”"
            : "*" + _we58TC(_we58Short(a.title, 3)) + "*"));
    else {
      const e = "mla" === i || "chicago" === i ? _we58TC(_we58Short(a.title)) : "apa" === i ? _we58TCapa(_we58Short(a.title)) : _we58Short(a.title);
      u =
        "article" === a.type || "chapter" === a.type || ("web" === a.type && "harvard" !== i)
          ? "“" + e + ("apa" !== i || n ? "”" : ",”")
          : "*" + e + "*" + ("apa" !== i || n ? "" : ",");
    }
    if ("mla" === i) return n ? u : u + (t ? r(" ") : "");
    const d = "chicago" === i ? " " : c || "apa" !== i ? ", " : " ";
    return n ? u + " (" + l.yd + (t ? r(", ") : "") + ")" : u + d + l.yd + (t ? r(", ") : "");
  };
  if (n && 1 === e.length) return "mla" === i ? l(e[0], !1, !0) + (t ? " (" + _we58MlaRange(t) + ")" : "") : l(e[0], !0, !0);
  let c = e.slice();
  if (
    ("apa" === i &&
      c.sort(function (e, t) {
        const n = _we58SortKey(s[e]),
          o = _we58SortKey(s[t]);
        return n < o ? -1 : n > o ? 1 : 0;
      }),
    ("apa" === i || "harvard" === i || "chicago" === i) && c.length > 1)
  ) {
    const e = [],
      t = {};
    if (
      (c.forEach(function (n) {
        const a = o.by[n].names;
        a && void 0 !== t[a] ? e[t[a]].push(n) : (a && (t[a] = e.length), e.push([n]));
      }),
      e.some(function (e) {
        return e.length > 1;
      }))
    ) {
      const t = function (e) {
        const t = o.by[e].yd;
        return /^\d{4}/.test(t) ? t : "0000" + t;
      };
      return (
        "(" +
        e
          .map(function (e) {
            return 1 === e.length
              ? l(e[0], !1, !1)
              : (e.sort(function (e, n) {
                  return t(e) < t(n) ? -1 : t(e) > t(n) ? 1 : 0;
                }),
                o.by[e[0]].names +
                  ("chicago" === i ? " " : ", ") +
                  e
                    .map(function (e) {
                      return o.by[e].yd;
                    })
                    .join(", "));
          })
          .join("; ") +
        ")"
      );
    }
  }
  return (
    "(" +
    c
      .map(function (e) {
        return l(e, 1 === c.length, !1);
      })
      .join("; ") +
    ")"
  );
}
function _we58SortKey(e, t) {
  const n = "mla" === t && _we58MlaSelf(e) ? [] : _we58Au(e),
    o = n.length
      ? n
          .map(function (e) {
            return (e.o ? _we58Clean(e.o) : _we58Clean(e.f) + " " + _we58Ini(e.g)).toLowerCase();
          })
          .join(" ")
      : _we58SortT(e.title),
    a = /^\d{4}/.test(_we58Clean(e.year)) ? _we58Clean(e.year) : "0000";
  return o.normalize("NFKD").replace(/[̀-ͯ]/g, "") + "" + a + "" + _we58SortT(e.title);
}
function _we58S() {
  if (!we) return { style: "apa", list: [] };
  const e = we.data;
  if (!e.src58) {
    const t = e.sources58;
    ((e.src58 = {
      style: t && WE58_CST[t.style] ? t.style : "apa",
      list:
        t && Array.isArray(t.list)
          ? t.list.map(function (e) {
              return Object.assign({}, e, { keep: !0 });
            })
          : [],
    }),
      t && (e.src58.file = !0));
  }
  return e.src58;
}
function _we58SrcGet(e) {
  return (
    _we58S().list.find(function (t) {
      return t.id === e;
    }) || null
  );
}
function _we58Tag(e) {
  const t = _we58Au(e)[0];
  let n =
    String(t ? t.o || t.f || t.g : e.title || "Src")
      .normalize("NFKD")
      .replace(/[^A-Za-z]/g, "")
      .slice(0, 3) || "Src";
  n = n.charAt(0).toUpperCase() + n.slice(1).toLowerCase();
  const o = /^\d{4}/.test(_we58Clean(e.year)) ? _we58Clean(e.year).slice(2, 4) : "nd",
    a = new Set(
      _we58S().list.map(function (e) {
        return e.id;
      }),
    );
  let i = n + o,
    s = 0;
  for (; a.has(i);) i = n + o + ++s;
  return i;
}
function _we58Ital(e) {
  return String(e)
    .split("*")
    .map(function (e, t) {
      return t % 2 ? "<i>" + _weEsc(e) + "</i>" : _weEsc(e);
    })
    .join("");
}
function _we58Plain(e) {
  return String(e).replace(/\*/g, "");
}
function _we58SrcLine(e) {
  const t = _we58Au(e).map(_we58Fam),
    n = t.length ? (t.length > 2 ? t[0] + " et al." : t.join(" and ")) : "",
    o = _we58Clean(e.title) || "Untitled";
  return (n ? n + " (" + (_we58Clean(e.year) || "n.d.") + ") " : "") + (o.length > 90 ? o.slice(0, 88) + "…" : o);
}
function _we58Cites() {
  return we ? Array.prototype.slice.call(_weDoc().querySelectorAll(".we58-cite, .we58-citew")) : [];
}
function _we58CiteIds(e) {
  return String(e.classList.contains("we58-citew") ? e.dataset.tags || "" : e.dataset.cite || "")
    .split(",")
    .filter(Boolean);
}
function _we58Order() {
  const e = [],
    t = {};
  return (
    _we58Cites().forEach(function (n) {
      _we58CiteIds(n).forEach(function (n) {
        !t[n] && _we58SrcGet(n) && ((t[n] = 1), e.push(n));
      });
    }),
    e
  );
}
function _we58Now(e) {
  const t = _we58S(),
    n = _we58Order();
  e && -1 === n.indexOf(e.id) && n.push(e.id);
  const o = n
    .map(function (t) {
      return e && e.id === t ? e : _we58SrcGet(t);
    })
    .filter(Boolean);
  return { S: t, order: n, cited: o, ctx: _we58Ctx(t.style, o, n) };
}
function _we58CiteRefresh() {
  if (!we) return !1;
  const e = _we58Now();
  let t = !1;
  return (
    _we58Cites().forEach(function (n) {
      if (n.classList.contains("we58-citew")) return;
      const o = _we58CiteIds(n).filter(function (e) {
        return _we58SrcGet(e);
      });
      if ((n.classList.toggle("we58-cite-lost", !o.length), !o.length)) return void (n.title = "Its source is no longer in this document's sources");
      const a = _we58CiteText(o, n.dataset.pg || "", "1" === n.dataset.narr, e.ctx, e.cited);
      (n.dataset.ct !== a &&
        ((n.innerHTML = _we58Ital(a)), (n.dataset.ct = a), n.dataset.a && (n.dataset.c58chg = n.dataset.c0 === _we58Plain(a) ? "" : "1"), (t = !0)),
        (n.title =
          "Citation: " +
          o
            .map(function (e) {
              return _we58SrcLine(_we58SrcGet(e));
            })
            .join("; ")),
        n.setAttribute("aria-label", "Citation " + _we58Plain(a)));
    }),
    t
  );
}
let _we58CiteTimer = 0;
function _we58CiteSoon() {
  (clearTimeout(_we58CiteTimer),
    (_we58CiteTimer = setTimeout(function () {
      try {
        _we58CiteRefresh();
      } catch (e) {}
    }, 250)));
}
function _we58CiteBefore(e) {
  let t = null;
  if (3 === e.startContainer.nodeType) {
    if (e.startOffset > 0) return null;
    t = e.startContainer.previousSibling;
  } else t = e.startContainer.childNodes[e.startOffset - 1] || null;
  for (; t && 3 === t.nodeType && !t.nodeValue.replace(/​/g, "");) t = t.previousSibling;
  return t && 1 === t.nodeType && t.classList.contains("we58-cite") ? t : null;
}
function we58Cite(e) {
  if (!we) return;
  if ((_weMenusClose(), _weBack(), !_we58SrcGet(e))) return;
  const t = window.getSelection();
  if (!t.rangeCount || !_weDoc().contains(t.getRangeAt(0).commonAncestorContainer)) return void showToast("Put the cursor where the citation should go.");
  const n = t.getRangeAt(0).cloneRange(),
    o = _weParaOf(n.endContainer);
  if (!o || o.classList.contains("we-lockp") || o.closest(".we-locked, .we-tbl-locked"))
    return void showToast("Put the cursor in your words, where the citation should go.");
  (_weSnap("type"), n.collapse(!1));
  const a = _we58CiteBefore(n);
  let i;
  if (a && "1" !== a.dataset.narr) {
    const t = _we58CiteIds(a);
    (-1 === t.indexOf(e) && t.push(e), (a.dataset.cite = t.join(",")), (a.dataset.pg = ""), (a.dataset.ct = ""), (i = a));
  } else {
    const t = 3 === n.startContainer.nodeType ? n.startContainer.nodeValue.slice(0, n.startOffset) : "";
    if (/[\wÀ-ɏ.,;:!?)\]”’"']$/.test(t)) {
      const e = document.createTextNode(" ");
      (n.insertNode(e), n.setStartAfter(e), n.collapse(!0));
    }
    ((i = document.createElement("span")),
      (i.className = "we-atom we58-cite"),
      (i.contentEditable = "false"),
      (i.dataset.cite = e),
      (i.dataset.pg = ""),
      (i.dataset.narr = ""),
      (i.dataset.ct = ""),
      n.insertNode(i));
  }
  const s = document.createRange();
  (s.setStartAfter(i), s.collapse(!0), t.removeAllRanges(), t.addRange(s), _weKeep(), _we58CiteRefresh(), _weChanged(), _weFocusDoc());
}
function _we58BibStyle() {
  const e = we.data.styles || (we.data.styles = {});
  if (e.Bibliography) return;
  const t = e[we.data.default] || {};
  ((e.Bibliography = Object.assign({}, t, { name: "Bibliography", left: 36, first: -36, next: we.data.default, list: null, missing: !0 })),
    delete e.Bibliography.ol,
    _weStylesCss());
}
function _we58BibFind() {
  const e = _weDoc();
  let t = Array.prototype.slice.call(e.querySelectorAll(':scope > .we-p[data-bib="1"]'));
  if (!t.length) {
    const n = e.querySelector(':scope > .we-p[data-style="Bibliography"]');
    if (n) {
      t = [n];
      let e = n.nextElementSibling;
      for (; e && e.matches('.we-p[data-style="Bibliography"]');) (t.push(e), (e = e.nextElementSibling));
    }
  }
  if (!t.length) return null;
  let n = t[0].previousElementSibling;
  const o = Object.keys(WE58_CST)
    .map(function (e) {
      return WE58_CST[e].head.toLowerCase();
    })
    .concat(["bibliography", "works cited", "reference list", "references"]);
  return (
    (n &&
      n.classList.contains("we-p") &&
      ("1" === n.dataset.bibh ||
        -1 !==
          o.indexOf(
            _weTextOf(n)
              .trim()
              .toLowerCase()
              .replace(/[\s:.]+$/, ""),
          ))) ||
      (n = null),
    { head: n, items: t }
  );
}
function _we58BibHtml(e) {
  const t = _we58Now(),
    n = WE58_CST[t.S.style],
    o = t.cited.slice();
  n.num
    ? o.sort(function (e, n) {
        return (t.ctx.nums[e.id] || 0) - (t.ctx.nums[n.id] || 0);
      })
    : o.sort(function (e, n) {
        const o = _we58SortKey(e, t.S.style),
          a = _we58SortKey(n, t.S.style);
        return o < a ? -1 : o > a ? 1 : 0;
      });
  let a = "";
  return (
    e &&
      (a +=
        '<p class="we-p" data-style="' +
        ((we.data.styles || {}).Heading1 ? "Heading1" : _weEsc(we.data.default)) +
        '" data-bibh="1"' +
        ("apa" === t.S.style || "mla" === t.S.style ? ' data-align="center"' : "") +
        ">" +
        _weEsc(n.head) +
        "</p>"),
    o.forEach(function (e) {
      const o = n.num ? ("ieee" === t.S.style ? "[" + t.ctx.nums[e.id] + "]" : t.ctx.nums[e.id] + ".") + "\t" : "";
      a += '<p class="we-p" data-style="Bibliography" data-bib="1">' + _weEsc(o) + _we58Ital(_we58Ref(e, t.ctx)) + "</p>";
    }),
    { html: a, count: o.length }
  );
}
function we58Bib(e) {
  if (!we) return;
  (_weMenusClose(), _weBack(), _we58CiteRefresh());
  const t = _we58BibFind();
  if ("update" === e) {
    if (!t) return void showToast("There's no list of references yet. Choose Bibliography to add one.");
    const e = _we58BibHtml(!1);
    if (!e.count) return void showToast("Cite a source in the text first: Insert Citation.");
    (_weSnap("table"), _we58BibStyle());
    const n = document.createElement("div");
    n.innerHTML = e.html;
    const o = t.items[0];
    return (
      Array.prototype.slice.call(n.children).forEach(function (e) {
        o.parentNode.insertBefore(e, o);
      }),
      t.items.forEach(function (e) {
        e.remove();
      }),
      t.head && "1" === t.head.dataset.bibh && (t.head.textContent = WE58_CST[_we58S().style].head),
      _weChanged(),
      _wePagSoon(),
      void showToast(
        "Citations and references updated (" + _we58S().list.length + " source" + (1 === _we58S().list.length ? "" : "s") + ", " + e.count + " cited).",
      )
    );
  }
  if (t)
    return (
      t.items[0].scrollIntoView({ block: "center" }),
      void showToast("The document has a list of references already: Update Citations and Bibliography brings it up to date.")
    );
  const n = _we58BibHtml(!0);
  n.count
    ? (_weSnap("table"),
      _we58BibStyle(),
      _wePlace(n.html),
      _weChanged(),
      _wePagSoon(),
      showToast("The list of references is in, in " + WE58_CST[_we58S().style].name + "."))
    : showToast("Cite a source in the text first: Insert Citation.");
}
function we58CiteStyle(e) {
  if (!we || !WE58_CST[e]) return;
  _weMenusClose();
  const t = _we58S();
  if (t.style === e) return;
  (_weSnap("type"), (t.style = e), _we58CiteRefresh());
  const n = _we58BibFind();
  if (n && _we58Now().cited.length) {
    const t = _we58BibHtml(!1),
      o = document.createElement("div");
    o.innerHTML = t.html;
    const a = n.items[0];
    (Array.prototype.slice.call(o.children).forEach(function (e) {
      a.parentNode.insertBefore(e, a);
    }),
      n.items.forEach(function (e) {
        e.remove();
      }),
      n.head && "1" === n.head.dataset.bibh && (n.head.textContent = WE58_CST[e].head));
  }
  (wxPaint(), _weChanged(), _wePagSoon(), showToast("Citations" + (n ? " and references" : "") + " now in " + WE58_CST[e].name + "."));
}

_weAtomHtml = (function (e) {
  return function (t) {
    if ("cite" === t.k && t.c) {
      const e = String(t.c).split("|"),
        n = (e[1] || "").split(",").filter(Boolean);
      let o = "",
        a = "";
      return (
        e.slice(2).forEach(function (e) {
          0 === e.indexOf("p=") ? (o = e.slice(2)) : "n=1" === e && (a = "1");
        }),
        '<span class="we-atom we58-cite" contenteditable="false" data-a="' +
          _weEsc(t.a) +
          '" data-cite="' +
          _weEsc(n.join(",")) +
          '" data-pg="' +
          _weEsc(o) +
          '" data-narr="' +
          a +
          '" data-c0="' +
          _weEsc(t.label || "") +
          '" data-ct="' +
          _weEsc(t.label || "") +
          '">' +
          _weEsc(t.label || "") +
          "</span>"
      );
    }
    const n = e.apply(this, arguments);
    return "cite-w" === t.k
      ? n
          .replace('class="we-atom we-chip', 'class="we-atom we58-citew we-chip')
          .replace('contenteditable="false"', 'contenteditable="false" data-tags="' + _weEsc((t.tags || []).join(",")) + '"')
      : n;
  };
})(_weAtomHtml);
_we58AtomPlan = (function (e) {
  return function (t) {
    if (t.classList.contains("we58-cite")) {
      const e = _we58CiteIds(t).filter(function (e) {
        return /^[A-Za-z0-9_]{1,40}$/.test(e);
      });
      if (!e.length) return t.dataset.a ? { a: t.dataset.a } : null;
      const n = String(t.dataset.pg || "")
          .replace(/\|/g, " ")
          .slice(0, 60),
        o = { c: "ah58c|" + e.join(",") + (n ? "|p=" + n : "") + ("1" === t.dataset.narr ? "|n=1" : ""), x: t.dataset.ct || t.textContent },
        a = t.closest(".we-p"),
        i = a ? _weFmt(t, a) : {};
      return (
        ["b", "u", "s", "f", "sz", "c", "hl"].forEach(function (e) {
          null != i[e] && !1 !== i[e] && (o[e] = i[e]);
        }),
        { cite: o }
      );
    }
    return e ? e(t) : null;
  };
})(_we58AtomPlan);
_wePlan315 = (function (e) {
  return function (t) {
    const n = e.apply(this, arguments),
      o = we && we.data.src58;
    if (o && (o.list.length || o.file)) {
      const e = _we58Order();
      t.sources58 = {
        style: o.style,
        list: o.list.map(function (t) {
          const n = {};
          ([
            "id",
            "type",
            "au",
            "ed",
            "year",
            "title",
            "cont",
            "vol",
            "iss",
            "pages",
            "edn",
            "pub",
            "place",
            "url",
            "doi",
            "acc",
            "inst",
            "deg",
            "rno",
            "keep",
          ].forEach(function (e) {
            null == t[e] || "" === t[e] || (Array.isArray(t[e]) && !t[e].length) || (n[e] = t[e]);
          }),
            n.acc || t.keep || !/^\d{4}-\d{2}-\d{2}$/.test(t.added || "") || ("web" !== t.type && !t.url && !t.doi) || (n.acc = t.added));
          const o = e.indexOf(t.id);
          return (-1 !== o && (n.n = o + 1), n);
        }),
      };
    }
    return n;
  };
})(_wePlan315);
const WE58_CIC = {
  cite: '<path d="M4.5 13.5c0-3 1.4-5 4-5.8M4.5 13.5h3.6v4.2H4.5zM11 13.5c0-3 1.4-5 4-5.8M11 13.5h3.6v4.2H11z"/><path d="M19.5 4v6M16.5 7h6" stroke-width="1.6"/>',
  srcs: '<rect x="3" y="4" width="4.2" height="16" rx="1"/><rect x="9" y="4" width="4.2" height="16" rx="1"/><path d="M15.4 5.3l3.8-1 3.5 14.8-3.8 1z"/>',
  style: '<path d="M3.5 18.5L8.5 6l5 12.5M5.4 14h6.2"/><path d="M16 9h4.5M16 13h4.5M16 17h4.5"/>',
  bib: '<path d="M6 3.5h8.5l3.5 3.5v13.5H6z"/><path d="M14.5 3.5V7H18"/><path d="M9 11h6M9 14h6M9 17h4"/>',
};

let _we58CiteAt = null;
function _we58CiteOpen(e) {
  _we58CiteAt = e;
  const t = _we58CiteIds(e).filter(function (e) {
      return _we58SrcGet(e);
    }),
    n = document.getElementById("we58CiteMenu"),
    o = function (e, t, n) {
      return (
        '<button type="button" class="we-item" role="menuitem" onmousedown="event.preventDefault()" onclick="' +
        t +
        '"' +
        (n || "") +
        '><span class="we58-cm-t">' +
        e +
        "</span></button>"
      );
    },
    a = 1 === t.length,
    i = WE58_CST[_we58S().style].num;
  ((n.innerHTML =
    '<div class="we58-cm-h">' +
    _weEsc(
      t.length
        ? "Cites " +
            t
              .map(function (e) {
                return _we58SrcLine(_we58SrcGet(e));
              })
              .join("; ")
        : "Its source is no longer in this document",
    ) +
    "</div>" +
    (a ? o(e.dataset.pg ? "Change the page (" + _weEsc(e.dataset.pg) + ")…" : "Add a page…", "_we58CitePage()") : "") +
    (a
      ? o(
          "1" === e.dataset.narr
            ? i
              ? "Number only, as [1]"
              : "In brackets, as (Smith, 2024)"
            : i
              ? "Name the author: Smith [1]"
              : "Name in the sentence: Smith (2024)",
          "_we58CiteNarr()",
        )
      : "") +
    o("Add another source here", "_we58CiteMore()") +
    t
      .map(function (e) {
        return o("Change the source: " + _weEsc(_we58Short(_we58SrcLine(_we58SrcGet(e)), 6)) + "…", "_we58MenusOff();we58SourceEdit('" + _js(e) + "')");
      })
      .join("") +
    o("Take the citation away", "_we58CiteDel()")),
    _we58MenuAt(n, e));
}
function _we58MenusOff() {
  _weMenusClose();
}
function _we58CiteCaretAfter(e) {
  const t = document.createRange();
  (t.setStartAfter(e), t.collapse(!0));
  const n = window.getSelection();
  (_weDoc().focus(), n.removeAllRanges(), n.addRange(t), _weKeep());
}
function _we58CitePage() {
  const e = _we58CiteAt;
  (_weMenusClose(),
    e &&
      e.isConnected &&
      _we58Modal(
        "we58CitePg",
        "The page of this citation",
        function () {
          return (
            '<p class="we58-mnote">For example: 12, 12-14 or para. 3</p>' +
            _we58In("we58CitePgIn", "Page", e.dataset.pg || "", 'type="text" maxlength="40" autocomplete="off" inputmode="text"')
          );
        },
        function () {
          (_weSnap("type"),
            (e.dataset.pg = _we58Clean(_we58V("we58CitePgIn")).replace(/\|/g, " ").slice(0, 40)),
            (e.dataset.ct = ""),
            _we58CiteRefresh(),
            _weChanged(),
            setTimeout(function () {
              _we58CiteCaretAfter(e);
            }, 0));
        },
        "Done",
      ));
}
function _we58CiteNarr() {
  const e = _we58CiteAt;
  (_weMenusClose(),
    e &&
      e.isConnected &&
      (_weSnap("type"), (e.dataset.narr = "1" === e.dataset.narr ? "" : "1"), (e.dataset.ct = ""), _we58CiteRefresh(), _weChanged(), _we58CiteCaretAfter(e)));
}
function _we58CiteMore() {
  const e = _we58CiteAt;
  (_weMenusClose(),
    e &&
      e.isConnected &&
      ("1" === e.dataset.narr && (_weSnap("type"), (e.dataset.narr = ""), (e.dataset.ct = ""), _we58CiteRefresh()),
      _we58CiteCaretAfter(e),
      setTimeout(we58CiteMenu, 0)));
}
function _we58CiteDel() {
  const e = _we58CiteAt;
  if ((_weMenusClose(), !e || !e.isConnected)) return;
  _weSnap("delete");
  const t = document.createRange();
  (t.setStartBefore(e), t.collapse(!0));
  const n = e.previousSibling;
  (n && 3 === n.nodeType && / $/.test(n.nodeValue) && (n.nodeValue = n.nodeValue.slice(0, -1)),
    e.remove(),
    _weNormalize(),
    _we58CiteRefresh(),
    _weChanged(),
    _weFocusDoc());
}
function we58Sources() {
  if (!we) return;
  _weMenusClose();
  const e = _we58S(),
    t = _we58Order();
  _we58Modal("we58SrcM", "Sources of this document", function () {
    const n = e.list
      .slice()
      .sort(function (e, t) {
        const n = _we58SortKey(e),
          o = _we58SortKey(t);
        return n < o ? -1 : n > o ? 1 : 0;
      })
      .map(function (e) {
        const n = -1 !== t.indexOf(e.id);
        return (
          '<li class="we58-srow"><div class="we58-sref">' +
          _we58Ital(_we58Ref(e, _we58Now(n ? null : e).ctx)) +
          '</div><div class="we58-sfoot"><span class="we58-stag' +
          (n ? " on" : "") +
          '">' +
          (n ? "Cited" : "Not cited yet") +
          '</span><button type="button" class="btn btn-secondary we58-sbtn" onclick="_we58ModalClose(\'we58SrcM\');we58Cite(\'' +
          _js(e.id) +
          '\')">Cite here</button><button type="button" class="btn btn-secondary we58-sbtn" onclick="we58SourceEdit(\'' +
          _js(e.id) +
          '\')">Change</button><button type="button" class="btn btn-secondary we58-sbtn" onclick="_we58SourceDel(\'' +
          _js(e.id) +
          "')\"" +
          (n ? ' aria-disabled="true" title="It is cited in the text: take its citations away first"' : "") +
          ">Delete</button></div></li>"
        );
      })
      .join("");
    return (
      '<p class="we58-mnote">' +
      (e.list.length
        ? e.list.length + " source" + (1 === e.list.length ? "" : "s") + ", set out in " + _weEsc(WE58_CST[e.style].name) + ""
        : "No sources yet. Add each book, article or page you cite; Insert Citation then cites it in the style you choose.") +
      '</p><button type="button" class="btn btn-primary we58-sadd" onclick="we58SourceEdit(\'\')">Add a new source</button>' +
      (n ? '<ul class="we58-slist">' + n + "</ul>" : "")
    );
  });
}
function _we58SourceDel(e) {
  if (-1 !== _we58Order().indexOf(e)) return void showToast("This source is cited in the text. Take its citations away first.");
  const t = _we58S();
  (_weSnap("delete"),
    (t.list = t.list.filter(function (t) {
      return t.id !== e;
    })),
    _weChanged(),
    we58Sources());
}
document.addEventListener(
  "click",
  function (e) {
    const t = e.target.closest && e.target.closest("#weDoc .we58-cite");
    t && we && (e.preventDefault(), e.stopPropagation(), _we58CiteOpen(t));
  },
  !0,
);
const WE58_SFIELDS = {
    book: ["au", "year", "title", "edn", "pub", "place", "doi", "url"],
    chapter: ["au", "year", "title", "ed", "cont", "edn", "pages", "pub", "place", "doi", "url"],
    article: ["au", "year", "title", "cont", "vol", "iss", "pages", "doi", "url"],
    web: ["au", "year", "title", "cont", "url", "acc"],
    report: ["au", "year", "title", "rno", "pub", "place", "doi", "url", "acc"],
    thesis: ["au", "year", "title", "deg", "inst", "place", "url", "acc"],
  },
  WE58_SLABEL = {
    title: {
      book: "Title of the book",
      chapter: "Title of the chapter",
      article: "Title of the article",
      web: "Title of the page",
      report: "Title of the report",
      thesis: "Title of the thesis",
    },
    cont: { chapter: "Title of the book", article: "Journal", web: "Name of the website" },
    year: "Year",
    edn: "Edition (if not the first)",
    pub: "Publisher",
    place: "Place of publication (city)",
    doi: "DOI",
    url: "Web address (URL)",
    acc: "Date you read it online",
    vol: "Volume",
    iss: "Issue",
    pages: "Pages",
    rno: "Report number",
    inst: "University or institution",
    deg: "Degree",
  };
let _we58Edit = null;
function we58SourceEdit(e, t) {
  if (!we) return;
  _weMenusClose();
  _we58S();
  const n = e ? _we58SrcGet(e) : null;
  ((_we58Edit = JSON.parse(JSON.stringify(n || { type: "book", au: [{ f: "", g: "" }] }))),
    (_we58Edit.au && _we58Edit.au.length) || (_we58Edit.au = [{ f: "", g: "" }]),
    (_we58Edit.thenCite = !!t),
    (_we58Edit.oldId = e || ""),
    _we58Modal(
      "we58SrcF",
      n ? "Change the source" : "A new source",
      _we58SrcForm,
      function () {
        return _we58SrcSave();
      },
      n ? "Save" : t ? "Add and cite" : "Add",
    ));
}
function _we58NameRows(e, t, n) {
  const o = 1 === t.length && null != t[0].o;
  let a = '<fieldset class="we58-names" data-k="' + e + '"><legend class="we58-legend">' + (n ? "Editors" : "Authors") + "</legend>";
  return (
    n || (a += _we58Chk("we58SOrg", "The author is an organisation", o).replace("<input", '<input onchange="_we58SrcOrg(this.checked)"')),
    o
      ? (a += _we58In("we58SOrgN", "Name of the organisation", t[0].o, 'type="text" maxlength="200" autocomplete="off" oninput="_we58SrcPreview()"'))
      : (t.forEach(function (o, i) {
          a +=
            '<div class="we58-nrow2"><label class="we58-field"><span>' +
            (n ? "Editor" : "Author") +
            " " +
            (i + 1) +
            ': family name</span><input type="text" data-n="f" data-i="' +
            i +
            '" value="' +
            _weEsc(o.f || "") +
            '" maxlength="120" autocomplete="off" spellcheck="false" oninput="_we58SrcPreview()"></label><label class="we58-field"><span>Given names</span><input type="text" data-n="g" data-i="' +
            i +
            '" value="' +
            _weEsc(o.g || "") +
            '" maxlength="120" autocomplete="off" spellcheck="false" oninput="_we58SrcPreview()"></label>' +
            (t.length > 1
              ? '<button type="button" class="we58-ndel" onclick="_we58SrcName(\'' +
                _js(e) +
                "', 'del', " +
                _jn(i) +
                ')" aria-label="Take away ' +
                (n ? "editor" : "author") +
                " " +
                (i + 1) +
                '">' +
                _we58Svg('<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>') +
                "</button>"
              : "") +
            "</div>";
        }),
        (a +=
          '<button type="button" class="btn btn-secondary we58-nadd2" onclick="_we58SrcName(\'' +
          _js(e) +
          "', 'add')\">Add " +
          (n ? "an editor" : "another author") +
          "</button>")),
    a + "</fieldset>"
  );
}
function _we58SrcForm() {
  const e = _we58Edit,
    t = WE58_SFIELDS[e.type] || WE58_SFIELDS.book;
  let n =
    '<div class="we58-form we58-sform">' +
    _we58Sel("we58SType", WE58_SKIND, e.type, "Kind of source")
      .replace("<select", '<select onchange="_we58SrcType(this.value)"')
      .replace('class="we58-field"', 'class="we58-field we58-span2"');
  return (
    t.forEach(function (t) {
      if ("au" === t) return void (n += '<div class="we58-span2">' + _we58NameRows("au", e.au || [], !1) + "</div>");
      if ("ed" === t) return void (n += '<div class="we58-span2">' + _we58NameRows("ed", e.ed && e.ed.length ? e.ed : [{ f: "", g: "" }], !0) + "</div>");
      const o = "object" == typeof WE58_SLABEL[t] ? WE58_SLABEL[t][e.type] : WE58_SLABEL[t];
      if ("deg" === t) return void (n += _we58Sel("we58S_deg", WE58_DEG, e.deg || "phd", o).replace("<select", '<select onchange="_we58SrcPreview()"'));
      const a = "title" === t || "cont" === t || "url" === t || "pub" === t,
        i =
          "acc" === t
            ? 'type="date" onchange="_we58SrcPreview()"'
            : 'type="text" maxlength="' +
              ("title" === t ? 400 : 200) +
              '" autocomplete="off"' +
              ("year" === t ? ' inputmode="numeric"' : "") +
              ' oninput="_we58SrcPreview()"';
      n += _we58In("we58S_" + t, o, e[t] || "", i).replace('class="we58-field"', 'class="we58-field' + (a ? " we58-span2" : "") + '"');
    }),
    (n +=
      '</div><div class="we58-legend">How it will read in ' +
      _weEsc(WE58_CST[_we58S().style].name) +
      '</div><div class="we58-sprev" id="we58SPrev" aria-live="polite"></div><p class="we58-serr" id="we58SErr" role="alert" hidden></p>'),
    setTimeout(_we58SrcPreview, 0),
    n
  );
}
function _we58SrcRead() {
  const e = _we58Edit;
  return (
    (WE58_SFIELDS[e.type] || WE58_SFIELDS.book).forEach(function (t) {
      if ("au" === t || "ed" === t) {
        const n = document.querySelector('#we58SrcF fieldset[data-k="' + t + '"]');
        if (!n) return;
        const o = document.getElementById("we58SOrg");
        if ("au" === t && o && o.checked) {
          const t = document.getElementById("we58SOrgN");
          return void (e.au = [{ o: t ? t.value : "" }]);
        }
        const a = [];
        return (
          n.querySelectorAll('input[data-n="f"]').forEach(function (e) {
            const t = Number(e.dataset.i),
              o = n.querySelector('input[data-n="g"][data-i="' + t + '"]');
            a.push({ f: e.value, g: o ? o.value : "" });
          }),
          void (e[t] = a)
        );
      }
      const n = document.getElementById("we58S_" + t);
      n && (e[t] = n.value);
    }),
    e
  );
}
function _we58SrcPreview() {
  const e = document.getElementById("we58SPrev");
  if (!e) return;
  const t = _we58SrcRead(),
    n = Object.assign({}, t, { id: t.oldId || "_new" });
  n.au &&
    (n.au = n.au.filter(function (e) {
      return _we58Clean(e.o) || _we58Clean(e.f) || _we58Clean(e.g);
    }));
  const o = _we58Now(n);
  e.innerHTML =
    '<div class="we58-sp-ref">' +
    _we58Ital(_we58Ref(n, o.ctx)) +
    '</div><div class="we58-sp-cite">In the text: ' +
    _we58Ital(_we58CiteText([n.id], "", !1, o.ctx, o.cited)) +
    (WE58_CST[o.S.style].num ? "" : " · " + _we58Ital(_we58CiteText([n.id], "", !0, o.ctx, o.cited))) +
    "</div>";
}
function _we58SrcType(e) {
  (_we58SrcRead(), (_we58Edit.type = e), _we58SrcRefill());
}
function _we58SrcOrg(e) {
  (_we58SrcRead(), (_we58Edit.au = e ? [{ o: "" }] : [{ f: "", g: "" }]), _we58SrcRefill());
  const t = document.getElementById(e ? "we58SOrgN" : "we58SrcF");
  e && t && t.focus();
}
function _we58SrcName(e, t, n) {
  _we58SrcRead();
  const o = _we58Edit,
    a = o[e] && o[e].length ? o[e] : [{ f: "", g: "" }];
  ("add" === t && a.length < 60 && a.push({ f: "", g: "" }), "del" === t && a.splice(n, 1), (o[e] = a), _we58SrcRefill());
  const i = document.querySelector('#we58SrcF fieldset[data-k="' + e + '"]'),
    s = i ? i.querySelectorAll('input[data-n="f"]') : [];
  "add" === t && s.length && s[s.length - 1].focus();
}
function _we58SrcRefill() {
  const e = document.getElementById("we58SrcF");
  if (!e) return;
  const t = e.querySelector(".modal-body"),
    n = t.scrollTop;
  ((t.innerHTML = _we58SrcForm()), (t.scrollTop = n));
}
function _we58SrcSave() {
  const e = _we58SrcRead(),
    t = document.getElementById("we58SErr"),
    n = function (e, n) {
      t && ((t.textContent = e), (t.hidden = !1));
      const o = n && document.getElementById(n);
      return (o && o.focus(), !1);
    },
    o = { type: e.type };
  if (
    (["year", "title", "cont", "vol", "iss", "pages", "edn", "pub", "place", "url", "doi", "acc", "inst", "deg", "rno"].forEach(function (t) {
      -1 !== (WE58_SFIELDS[e.type] || []).indexOf(t) && _we58Clean(e[t]) && (o[t] = _we58Clean(e[t]).slice(0, 400));
    }),
    (o.au = (e.au || [])
      .map(function (e) {
        return null != e.o ? { o: _we58Clean(e.o).slice(0, 200) } : { f: _we58Clean(e.f).slice(0, 120), g: _we58Clean(e.g).slice(0, 120) };
      })
      .filter(function (e) {
        return e.o || e.f || e.g;
      })),
    "chapter" === e.type &&
      (o.ed = (e.ed || [])
        .map(function (e) {
          return { f: _we58Clean(e.f).slice(0, 120), g: _we58Clean(e.g).slice(0, 120) };
        })
        .filter(function (e) {
          return e.f || e.g;
        })),
    !o.title)
  )
    return n("Give the source its title.", "we58S_title");
  if (o.year && !/^(?:1[0-9]{3}|20[0-9]{2})[a-z]?$/.test(o.year) && !/^(?:in press|forthcoming)$/i.test(o.year))
    return n("The year is four figures, as 2024 (or leave it empty if there is none).", "we58S_year");
  if (o.url && !/^https?:\/\/\S+\.\S+/i.test(o.url)) return n("The web address starts with https://", "we58S_url");
  if (o.doi && !/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)?10\.\d{4,9}\/\S+$/i.test(o.doi))
    return n("A DOI starts with 10. (as 10.1037/ppm0000185).", "we58S_doi");
  !o.url || o.acc || ("web" !== e.type && "report" !== e.type && "thesis" !== e.type) || (o.acc = _we58Today());
  const a = _we58S();
  _weSnap("type");
  const i = e.oldId ? _we58SrcGet(e.oldId) : null;
  (i
    ? (Object.keys(i).forEach(function (e) {
        "id" !== e && "added" !== e && delete i[e];
      }),
      Object.assign(i, o))
    : ((o.added = _we58Today()), (o.id = _we58Tag(o)), a.list.push(o)),
    _we58CiteRefresh());
  const s = _we58BibFind();
  if (s && i && -1 !== _we58Order().indexOf(i.id)) {
    const e = _we58BibHtml(!1),
      t = document.createElement("div");
    t.innerHTML = e.html;
    const n = s.items[0];
    (Array.prototype.slice.call(t.children).forEach(function (e) {
      n.parentNode.insertBefore(e, n);
    }),
      s.items.forEach(function (e) {
        e.remove();
      }));
  }
  _weChanged();
  const r = e.thenCite && !i ? o.id : "";
  return (
    setTimeout(function () {
      r ? we58Cite(r) : document.getElementById("we58SrcM") && "flex" === document.getElementById("we58SrcM").style.display && we58Sources();
    }, 0),
    !0
  );
}
const WE58F = { rib: "full", peek: !1, qat: null, netShown: 0 };

function we58Touch(on) {
  const ed = document.getElementById("wordEd");
  on = on == null ? !ed.classList.contains("we58-touch") : !!on;
  ed.classList.toggle("we58-touch", on);
  try {
    localStorage.setItem("mc_we58_touch", on ? "1" : "0");
  } catch (e) {}
  wxTools();
  setTimeout(_weFit, 0);
}
function we58Rename() {
  we &&
    (we.isNew
      ? _we58Modal(
          "we58RenameM",
          "Rename",
          function () {
            return (
              '<p class="we58-mnote">The document’s name, and the Word file’s</p>' +
              _we58In("we58RenameIn", "Name", we.name || "", 'type="text" maxlength="80" autocomplete="off" spellcheck="false"')
            );
          },
          function () {
            (weRename(_we58V("we58RenameIn")), _we58Title());
            const e = document.getElementById("weName");
            e && (e.value = we.name);
          },
          "Rename",
        )
      : we58File("info"));
}
function _we58Title() {
  if (!we) return;
  document.getElementById("weNameText").textContent = we.name;
  document.title = (we.name || "Document") + " - Write";
}

function _we58FullOk() {
  return !(!document.fullscreenEnabled && !document.webkitFullscreenEnabled);
}
function _we58FullNow() {
  return !(!document.fullscreenElement && !document.webkitFullscreenElement);
}
function we58Full(e) {
  if (!_we58FullOk()) return;
  e = null == e ? !_we58FullNow() : !!e;
  const t = document.documentElement;
  try {
    if (e && !_we58FullNow()) {
      WE58F.fullByRib = "auto" === WE58F.rib;
      const e = t.requestFullscreen ? t.requestFullscreen() : t.webkitRequestFullscreen && t.webkitRequestFullscreen();
      e && e.catch && e.catch(function () {});
    } else if (!e && _we58FullNow()) {
      WE58F.fullByRib = !1;
      const e = document.exitFullscreen ? document.exitFullscreen() : document.webkitExitFullscreen && document.webkitExitFullscreen();
      e && e.catch && e.catch(function () {});
    }
  } catch (e) {}
}

function _we58Open() {
  const e = document.getElementById("wordEd");
  return !(!we || !e || e.hidden);
}

function _we58EscGuard(e) {
  "Escape" === e.key && _we58Open() && (WE58F.peek && !e.defaultPrevented && _we58Peek(!1), e.preventDefault());
}

_miniCloseTop = (function (e) {
  return function () {
    return _we58Open() ? (_we58BackStep(), !0) : e.apply(this, arguments);
  };
})(_miniCloseTop);

function weFileOpen() {
  we && we58File("info");
}

WE58_KEYS.push([
  "F1",
  "Show or hide the tool bar",
  function (e) {
    return !e.shiftKey && !e.altKey && "F1" === e.key;
  },
  function () {
    we58Rib("full" === WX.bar ? "tabs" : "full");
  },
]);

const WE58Z = { min: 10, max: 500, g: null, timer: 0, t: null, gs: null, ov: null, drag: !1, base: null, own: null, doc: null, docKey: null, pvRaf: 0 };
function _we58K() {
  try {
    return _vz() || 1;
  } catch (e) {
    return 1;
  }
}
function _we58Clamp(e) {
  return Math.max(WE58Z.min, Math.min(WE58Z.max, Math.round(Number(e) || 100)));
}
function _we58ToSl(e) {
  return e <= 100 ? ((e - 10) / 90) * 500 : 500 + ((e - 100) / 400) * 500;
}
function _we58FromSl(e) {
  return ((e = Number(e) || 0), Math.abs(e - 500) <= 10 ? 100 : _we58Clamp(e <= 500 ? 10 + (e / 500) * 90 : 100 + ((e - 500) / 500) * 400));
}
function _we58Step(e, t) {
  return _we58Clamp(t > 0 ? 10 * Math.floor(e / 10 + 1e-6) + 10 : 10 * Math.ceil(e / 10 - 1e-6) - 10);
}
function _we58ZDefault() {
  const e = document.getElementById("weScroll"),
    t = _wePage(),
    n = e ? e.clientWidth : 1024;
  return n < 700 ? { m: "width", p: 100 } : t.w * WE_PX + 48 <= n ? { m: "pct", p: 100, auto: !0 } : { m: "width", p: 100 };
}
function _we58Store() {
  let e = null;
  try {
    e = JSON.parse(localStorage.getItem("mc_we58_docs") || "null");
  } catch (e) {}
  const t = "function" == typeof _w57Base ? _w57Base() : "";
  return (
    (e && "object" == typeof e && e.base === t) || (e = { base: t, zoom: {}, pins: [], edit: {} }),
    (e.zoom = e.zoom || {}),
    (e.pins = e.pins || []),
    (e.edit = e.edit || {}),
    e
  );
}
function _we58StoreSave(e) {
  (["zoom", "edit"].forEach(function (t) {
    const n = e[t],
      o = Object.keys(n);
    o.length > 60 &&
      o
        .sort(function (e, t) {
          return (n[e].t || 0) - (n[t].t || 0);
        })
        .slice(0, o.length - 60)
        .forEach(function (e) {
          delete n[e];
        });
  }),
    e.pins.length > 60 && (e.pins = e.pins.slice(-60)));
  try {
    localStorage.setItem("mc_we58_docs", JSON.stringify(e));
  } catch (e) {}
}
try {
  localStorage.removeItem("mc_we58_zoom");
} catch (e) {}
function _we58ZLoad() {
  const e = we.docId && _we58Store().zoom[we.docId];
  ((we.z58 = e && /^(pct|width|text|page)$/.test(e.m) ? { m: e.m, p: _we58Clamp(e.p) } : _we58ZDefault()), (we.z58.doc = we.docId));
}
function _we58ZSave() {
  if (!we || !we.docId || !we.z58) return;
  const e = _we58Store(),
    t = "pages" === we.z58.m ? we.z58.back || { m: "width", p: 100 } : we.z58;
  ((e.zoom[we.docId] = { m: t.m, p: t.p || 100, t: Date.now() }), _we58StoreSave(e));
}
function _we58ZR(e) {
  const t = document.getElementById("weScroll"),
    n = _wePage(),
    o = n.w * WE_PX,
    a = n.h * WE_PX,
    i = Math.max(200, t.clientWidth),
    s = Math.max(160, t.clientHeight),
    r = i < 700 ? 8 : 24;
  let l;
  return (
    (l =
      "width" === e.m
        ? (i - 2 * r) / o
        : "text" === e.m
          ? (i - 2 * r) / Math.max(40, (n.w - n.ml - n.mr) * WE_PX)
          : "page" === e.m
            ? Math.min((i - 2 * r) / o, (s - 28) / a)
            : (e.p || 100) / 100 / _we58K()),
    e.auto && "pct" === e.m && (l = Math.min(l, (i - 2 * r) / o)),
    Math.max(WE58Z.min / 100 / _we58K(), Math.min(WE58Z.max / 100 / _we58K(), l))
  );
}
function _we58ZPct() {
  return we
    ? "read" === (we.view || "print")
      ? Math.round(((we.readK || 1.15) / 1.15) * 100)
      : WE58Z.ov
        ? Math.round(WE58Z.ov.s * (we.zoom || 1) * _we58K() * 100)
        : Math.round((we.zoom || 1) * _we58K() * 100)
    : 100;
}
function _we58ZShow(e) {
  null == e && (e = _we58ZPct());
  const t = document.getElementById("weZoomPct");
  t && ((t.textContent = e + "%"), t.setAttribute("aria-label", "Zoom " + e + "%: choose a zoom"), (t.title = "Zoom (" + e + "%)"));
  const n = document.getElementById("weZoom");
  (n && !WE58Z.drag && (n.value = String(Math.round(_we58ToSl(e)))), n && n.setAttribute("aria-valuetext", e + "%"));
}
function _we58ElAt(e) {
  const t = _weDoc().children;
  if (!t.length) return null;
  let n = 0,
    o = t.length - 1;
  for (; n < o;) {
    const a = (n + o) >> 1;
    t[a].getBoundingClientRect().bottom < e ? (n = a + 1) : (o = a);
  }
  return t[n];
}
function _we58Anchor(e) {
  const t = document.getElementById("weScroll"),
    n = document.getElementById("wePaper");
  if (!t || !n || !_weDoc()) return null;
  const o = t.getBoundingClientRect();
  let a, i;
  if (e && "number" == typeof e.x) ((a = e.x), (i = e.y));
  else {
    let e = null;
    const t = window.getSelection();
    if (t.rangeCount && _weDoc().contains(t.anchorNode)) {
      const n = t.getRangeAt(0).getClientRects();
      e = n.length ? n[n.length - 1] : t.getRangeAt(0).getBoundingClientRect();
    }
    e && e.height && e.top >= o.top && e.bottom <= o.bottom
      ? ((a = e.left), (i = e.top + e.height / 2))
      : ((a = o.left + o.width / 2), (i = o.top + o.height / 2));
  }
  const s = n.getBoundingClientRect(),
    r = _we58ElAt(i),
    l = r && r.getBoundingClientRect();
  return {
    px: a,
    py: i,
    el: r,
    fy: l && l.height ? (i - l.top) / l.height : 0,
    fx: s.width ? (a - s.left) / s.width : 0.5,
    fd: s.height ? (i - s.top) / s.height : 0,
  };
}
function _we58AnchorBack(e, t) {
  if (!e) return;
  const n = document.getElementById("weScroll"),
    o = document.getElementById("wePaper"),
    a = _vz();
  let i;
  if (e.el && e.el.isConnected) {
    const t = e.el.getBoundingClientRect();
    i = t.top + e.fy * t.height;
  } else {
    const t = o.getBoundingClientRect();
    i = t.top + e.fd * t.height;
  }
  if (((n.scrollTop += (i - e.py) / a), t)) return;
  const s = o.getBoundingClientRect();
  n.scrollLeft += (s.left + e.fx * s.width - e.px) / a;
}
function we58ZoomTo(e, t) {
  if (!we) return;
  if (_we60Phone()) return _weFit();
  if (((e = _we58Clamp(e)), "read" === (we.view || "print"))) return ((we.readK = Math.max(0.8, Math.min(1.8, (1.15 * e) / 100))), void _weFit());
  if (WE58Z.ov) return ((WE58Z.ov.p = e), void _we58PvScale());
  const n = _we58Anchor(t);
  ((we.z58 = { m: "pct", p: e, doc: we.docId }), _weFit(), _we58AnchorBack(n), _we58ZSave());
}
function _we58ShowPage(e) {
  const t = document.getElementById("weScroll"),
    n = document.getElementById("wePaper");
  if (!e) return;
  let o;
  if (e.el && e.el.isConnected) {
    const t = e.el.getBoundingClientRect();
    o = t.top + e.fy * t.height;
  } else {
    const t = n.getBoundingClientRect();
    o = t.top + e.fd * t.height;
  }
  const a = document.querySelectorAll("#weSheets .we-sheet");
  let i = null;
  (a.forEach(function (e) {
    e.getBoundingClientRect().top - 18 <= o && (i = e);
  }),
    i && (t.scrollTop += (i.getBoundingClientRect().top - t.getBoundingClientRect().top - 14) / _vz()));
}
function _we58Gesture(e, t) {
  if (!we) return;
  if (((e = Math.max(WE58Z.min, Math.min(WE58Z.max, e))), clearTimeout(WE58Z.timer), "read" === (we.view || "print") || WE58Z.ov))
    return (
      (WE58Z.gp = e),
      _we58ZShow(Math.round(e)),
      void (WE58Z.timer = setTimeout(
        function () {
          const e = WE58Z.gp;
          ((WE58Z.gp = null), we58ZoomTo(e));
        },
        WE58Z.ov ? 60 : 140,
      ))
    );
  const n = document.getElementById("wePaper");
  if (!WE58Z.g) {
    const o = document.getElementById("weScroll").getBoundingClientRect(),
      a = t && "number" == typeof t.x ? t : { x: o.left + o.width / 2, y: o.top + o.height / 2 },
      i = n.getBoundingClientRect(),
      s = _vz();
    ((WE58Z.g = { p0: _we58ZPct(), p: e, a: _we58Anchor(a) }),
      (n.style.transformOrigin = ((a.x - i.left) / s).toFixed(1) + "px " + ((a.y - i.top) / s).toFixed(1) + "px"),
      (n.style.willChange = "transform"),
      (we.pinching = !0));
  }
  ((WE58Z.g.p = e),
    (n.style.transform = "scale(" + (e / WE58Z.g.p0).toFixed(4) + ")"),
    _we58ZShow(Math.round(e)),
    (WE58Z.timer = setTimeout(_we58GestureEnd, 200)));
}
function _we58GestureEnd() {
  clearTimeout(WE58Z.timer);
  const e = WE58Z.g;
  if (!e) return;
  WE58Z.g = null;
  const t = document.getElementById("wePaper");
  ((t.style.transform = ""),
    (t.style.transformOrigin = ""),
    (t.style.willChange = ""),
    (we.pinching = !1),
    we && ((we.z58 = { m: "pct", p: _we58Clamp(e.p), doc: we.docId }), _weFit(), _we58AnchorBack(e.a), _we58ZSave()));
}
function _we58Wheel(e) {
  if (!e.ctrlKey || !we || !_we58Open() || document.getElementById("wordEd").hidden) return;
  if (e.target.closest && e.target.closest(".wx-page, .we58-file")) return;
  e.preventDefault();
  const t = 1 === e.deltaMode || (Math.abs(e.deltaY) >= 40 && Math.abs(e.deltaY - Math.round(e.deltaY)) < 0.001),
    n = WE58Z.g ? WE58Z.g.p : null != WE58Z.gp ? WE58Z.gp : _we58ZPct(),
    o = t ? _we58Step(n, e.deltaY < 0 ? 1 : -1) : n * Math.exp(0.01 * -e.deltaY),
    a = document.getElementById("weScroll").getBoundingClientRect();
  _we58Gesture(o, e.clientX >= a.left && e.clientX <= a.right && e.clientY >= a.top && e.clientY <= a.bottom ? { x: e.clientX, y: e.clientY } : null);
}
function _we58Touch(e) {
  (e.addEventListener(
    "touchstart",
    function (e) {
      if (!we || 2 !== e.touches.length) return;
      e.stopImmediatePropagation();
      const t = e.touches;
      WE58Z.t = {
        d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY) || 1,
        p0: _we58ZPct(),
        x: (t[0].clientX + t[1].clientX) / 2,
        y: (t[0].clientY + t[1].clientY) / 2,
      };
    },
    { capture: !0, passive: !0 },
  ),
    e.addEventListener(
      "touchmove",
      function (e) {
        const t = WE58Z.t;
        if (!t || 2 !== e.touches.length) return;
        (e.preventDefault(), e.stopImmediatePropagation());
        const n = e.touches;
        _we58Gesture((t.p0 * Math.hypot(n[0].clientX - n[1].clientX, n[0].clientY - n[1].clientY)) / t.d, { x: t.x, y: t.y });
      },
      { capture: !0, passive: !1 },
    ));
  const t = function (e) {
    !WE58Z.t || e.touches.length >= 2 || ((WE58Z.t = null), e.stopImmediatePropagation(), WE58Z.g && _we58GestureEnd());
  };
  (e.addEventListener("touchend", t, !0),
    e.addEventListener("touchcancel", t, !0),
    e.addEventListener("gesturestart", function (e) {
      !WE58Z.t && we && (e.preventDefault(), (WE58Z.gs = { p0: _we58ZPct(), x: e.clientX, y: e.clientY }));
    }),
    e.addEventListener("gesturechange", function (e) {
      WE58Z.gs && (e.preventDefault(), _we58Gesture(WE58Z.gs.p0 * (e.scale || 1), "number" == typeof WE58Z.gs.x ? { x: WE58Z.gs.x, y: WE58Z.gs.y } : null));
    }),
    e.addEventListener("gestureend", function (e) {
      WE58Z.gs && (e.preventDefault(), (WE58Z.gs = null), WE58Z.g && _we58GestureEnd());
    }));
}

function we58ZoomWin() {
  if (!we) return;
  const e = we.z58 || {},
    t = _we58ZPct(),
    n = e.n || 2,
    o = WE58Z.ov ? "pages" : "pct" === e.m ? (200 === e.p || 100 === e.p || 75 === e.p ? String(e.p) : "") : e.m,
    a = _we58Modal(
      "we58ZoomBackdrop",
      "Zoom",
      function () {
        const e = function (e, t) {
          return '<label class="we58-zr"><input type="radio" name="we58z" value="' + e + '"' + (o === e ? " checked" : "") + "><span>" + t + "</span></label>";
        };
        return (
          '<div class="we58-zwin"><fieldset class="we58-zto"><legend>Zoom to</legend><div class="we58-zcols"><div>' +
          e("200", "200%") +
          e("100", "100%") +
          e("75", "75%") +
          "</div><div>" +
          e("width", "Page width") +
          e("text", "Text width") +
          e("page", "Whole page") +
          "</div><div>" +
          e("pages", "Many pages") +
          '<label class="we58-zn"><span>Pages across</span><select id="we58ZN">' +
          [1, 2, 3, 4, 5, 6]
            .map(function (e) {
              return "<option" + (e === n ? " selected" : "") + ">" + e + "</option>";
            })
            .join("") +
          '</select></label></div></div></fieldset><div class="we58-zrow"><label class="we58-zpl" for="we58ZP">Percent</label><span class="we58-zpin"><input type="number" id="we58ZP" min="' +
          WE58Z.min +
          '" max="' +
          WE58Z.max +
          '" step="1" value="' +
          t +
          '" inputmode="numeric" aria-describedby="we58ZPh"><span aria-hidden="true">%</span></span><span class="we58-zph" id="we58ZPh">10% to 500%</span></div><div class="we58-zprev"><span class="we58-zpl">Preview</span><div class="we58-zscreen" id="we58ZPrev" aria-hidden="true"></div></div></div>'
        );
      },
      function () {
        const e = (document.querySelector("#we58ZoomBackdrop input[name=we58z]:checked") || {}).value,
          n = _we58Clamp(document.getElementById("we58ZP").value || t);
        setTimeout(function () {
          ("width" === e || "text" === e || "page" === e
            ? we58ZoomFit(e)
            : "pages" === e
              ? we58Pages(Number(document.getElementById("we58ZN").value) || 2)
              : (WE58Z.ov && _we58PvClose(!0), "print" !== (we.view || "print") && "web" !== (we.view || "print") && weView("print"), we58ZoomTo(n)),
            _weFocusDoc());
        }, 0);
      },
      "OK",
    ),
    i = document.getElementById("we58ZP"),
    s = document.getElementById("we58ZN"),
    r = a.querySelectorAll("input[name=we58z]"),
    l = function (e) {
      const t = _wePage();
      if (/^\d+$/.test(e)) return Number(e);
      if ("pages" === e) {
        const e = document.getElementById("weScroll"),
          n = Number(s.value) || 2;
        return Math.round(100 * Math.min((e.clientWidth - 48 - 20 * (n - 1)) / n / (t.w * WE_PX), (e.clientHeight - 40) / (t.h * WE_PX)));
      }
      return Math.round(100 * _we58ZR({ m: e }));
    },
    c = function () {
      const e = (a.querySelector("input[name=we58z]:checked") || {}).value,
        t = document.getElementById("we58ZPrev"),
        n = document.getElementById("weScroll"),
        o = _wePage(),
        r = e ? l(e) : _we58Clamp(i.value),
        c = t.clientWidth / Math.max(240, n.clientWidth),
        u = "pages" === e ? Number(s.value) || 2 : 1,
        d = ((o.w * WE_PX * r) / 100) * c,
        w = ((o.h * WE_PX * r) / 100) * c,
        p = 20 * c,
        h = Math.max(4, (t.clientWidth - (u * d + (u - 1) * p)) / 2);
      let f = "";
      for (let e = 0; e < u; e++) {
        const t = Math.max(1, ((12 * WE_PX * r) / 100) * c);
        f +=
          '<div class="we58-zpg" style="left:' +
          (h + e * (d + p)).toFixed(1) +
          "px;top:8px;width:" +
          d.toFixed(1) +
          "px;height:" +
          w.toFixed(1) +
          "px;padding:" +
          (((o.mt * WE_PX * r) / 100) * c).toFixed(1) +
          "px " +
          (((o.mr * WE_PX * r) / 100) * c).toFixed(1) +
          "px 0 " +
          (((o.ml * WE_PX * r) / 100) * c).toFixed(1) +
          'px">' +
          (t >= 3 ? '<span style="font-size:' + t.toFixed(1) + 'px">AaBbCcDdEeXxYyZz</span>' : "") +
          '<i></i><i></i><i></i><i></i><i></i><i style="width:60%"></i></div>';
      }
      ((t.innerHTML = f),
        t.querySelectorAll("i").forEach(function (e) {
          const t = Math.max(1, ((12 * WE_PX * r) / 100) * c * 0.35);
          ((e.style.height = t.toFixed(1) + "px"), (e.style.marginTop = (1.6 * t).toFixed(1) + "px"));
        }));
    };
  (r.forEach(function (e) {
    e.addEventListener("change", function () {
      ((i.value = String(l(e.value))), c());
    });
  }),
    s.addEventListener("change", function () {
      ((a.querySelector('input[value="pages"]').checked = !0), (i.value = String(l("pages"))), c());
    }),
    i.addEventListener("input", function () {
      const e = Number(i.value);
      (r.forEach(function (t) {
        t.checked = /^\d+$/.test(t.value) && Number(t.value) === e;
      }),
        c());
    }),
    i.addEventListener("blur", function () {
      ((i.value = String(_we58Clamp(i.value))), c());
    }),
    c());
}
"function" == typeof logout &&
  (logout = (function (e) {
    return function (t) {
      if (!t || !t.keep)
        try {
          localStorage.removeItem("mc_we58_docs");
        } catch (e) {}
      return e.apply(this, arguments);
    };
  })(logout));
function _weFit314() {
  if (!we) return;
  (we.z58 && we.z58.doc === we.docId) || (WE58Z.ov && _we58PvClose(!0), _we58ZLoad());
  const e = document.getElementById("weScroll"),
    t = document.getElementById("wePaper"),
    n = _weDoc();
  if (!e || !t || !n) return;
  const o = _wePage(),
    a = we.view || "print",
    i = ((we.data.styles || {})[we.data.default] || {}).sz || 11,
    s = Math.max(240, e.clientWidth);
  let r;
  if (
    (t.classList.remove("reflow", "paged", "reading"),
    (t.style.width = ""),
    (t.style.padding = ""),
    (n.style.padding = ""),
    (n.style.minHeight = ""),
    "read" === a)
  )
    (t.classList.add("reading"), (r = (16 / (i * WE_PX)) * (we.readK || 1.15)), t.style.setProperty("--wk", r.toFixed(3)));
  else if ("web" === a) {
    t.classList.add("reflow");
    const e = (o.w - o.ml - o.mr) * WE_PX;
    ((r = "pct" === we.z58.m ? we.z58.p / 100 / _we58K() : s < 700 ? 16 / (i * WE_PX) : Math.min(1.25, (s - 120) / e)),
      (r = Math.max(WE58Z.min / 100 / _we58K(), r)),
      t.style.setProperty("--wk", r.toFixed(3)),
      s >= 700 && (t.style.width = Math.round(Math.min(s - 48, e * r + 120)) + "px"));
  } else
    (t.classList.add("paged"),
      (r = WE58Z.forceR || _we58ZR("pages" === we.z58.m ? we.z58.back || { m: "width" } : we.z58)),
      t.style.setProperty("--wk", r.toFixed(3)),
      (t.style.width = Math.round(o.w * WE_PX * r) + "px"),
      (n.style.padding = Math.round(o.mt * WE_PX * r) + "px " + Math.round(o.mr * WE_PX * r) + "px 0 " + Math.round(o.ml * WE_PX * r) + "px"));
  ((we.zoom = r),
    _we58ZShow(),
    _wePaginate(),
    "print" === a && "text" === we.z58.m && (e.scrollLeft = Math.max(0, Math.round(o.ml * WE_PX * r) - (s < 700 ? 8 : 24))),
    WE58Z.ov && _we58PvSoon());
}
function weZoomSet(e) {
  we58ZoomTo(100 * (Number(e) || 1));
}
function weZoomBy(e) {
  we && we58ZoomTo(_we58Step(_we58ZPct(), e > 0 ? 1 : -1));
}
function we58ZoomFit(e) {
  if (!we) return;
  if ("100" === e) return (WE58Z.ov && _we58PvClose(!0), "read" === (we.view || "print") && weView(we.before || "print"), void we58ZoomTo(100));
  ("print" !== (we.view || "print") && weView("print"), WE58Z.ov && _we58PvClose(!0));
  const t = _we58Anchor();
  ((we.z58 = { m: "width" === e || "text" === e || "page" === e ? e : "width", p: 100, doc: we.docId }),
    _weFit(),
    "page" === we.z58.m ? _we58ShowPage(t) : _we58AnchorBack(t, "text" === we.z58.m),
    _we58ZSave());
}
const WE58_PV_CSS =
  "#wordEd.we58-pvroot{position:static!important;inset:auto!important;display:block!important;width:auto!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;background:transparent!important;transform:none!important;z-index:auto!important;padding:0!important;margin:0!important;border:0!important;box-shadow:none!important;animation:none!important;opacity:1!important;visibility:visible!important}.we58-pvgrid{display:grid;justify-content:center;gap:22px 20px;padding:10px 24px 44px}.we58-pvtile{position:relative;overflow:hidden;background:#FFFFFF;border-radius:2px;box-shadow:0 0 0 1px rgba(0,0,0,.07),0 2px 6px rgba(0,0,0,.12);cursor:pointer;content-visibility:auto;outline:none}.we58-pvtile:hover{box-shadow:0 0 0 2px #8AB4F0,0 2px 8px rgba(0,0,0,.14)}.we58-pvtile:focus-visible{box-shadow:0 0 0 3px #174A99,0 2px 8px rgba(0,0,0,.14)}.we58-pvscale{position:absolute;left:0;top:0;transform-origin:0 0;pointer-events:none}.we58-pvscale #wePaper{box-shadow:none!important;margin:0!important}.we58-pvscale .we-sheet{box-shadow:none!important}.we58-pvcap{grid-column:1/-1;margin:2px 0 -4px;color:#424242;font:400 13px var(--sans);text-align:center}";
function _we58PvSheets() {
  if (!WE58Z.base) {
    let e = "";
    (Array.prototype.forEach.call(document.styleSheets, function (t) {
      if (!t.ownerNode || "weStyleCss" !== t.ownerNode.id)
        try {
          Array.prototype.forEach.call(t.cssRules, function (t) {
            3 !== t.type && (e += t.cssText + "\n");
          });
        } catch (e) {}
    }),
      (WE58Z.base = new CSSStyleSheet()),
      WE58Z.base.replaceSync(e),
      (WE58Z.own = new CSSStyleSheet()),
      WE58Z.own.replaceSync(WE58_PV_CSS));
  }
  const e = document.getElementById("weStyleCss"),
    t = e ? e.textContent : "";
  return (
    (WE58Z.doc && WE58Z.docKey === t) || ((WE58Z.doc = new CSSStyleSheet()), WE58Z.doc.replaceSync(t), (WE58Z.docKey = t)),
    [WE58Z.base, WE58Z.doc, WE58Z.own]
  );
}
function we58Pages(e) {
  if (!we) return;
  "print" !== (we.view || "print") && weView("print");
  const t = we.z58 || {},
    n = "pages" === t.m ? t.back : { m: t.m || "width", p: t.p || 100 };
  we.z58 = { m: "pages", n: Math.max(1, Math.min(6, Number(e) || 2)), back: n, doc: we.docId };
  const o = WE58Z.ov && WE58Z.ov.cur;
  ((WE58Z.ov = { s: 1, p: null, cur: o || _we58PageNow() }), _weFit(), _we58PvDraw(!0));
}
function _we58PageNow() {
  const e = document.getElementById("weScroll").getBoundingClientRect();
  let t = 1;
  return (
    document.querySelectorAll("#weSheets .we-sheet").forEach(function (n) {
      n.getBoundingClientRect().top <= e.top + e.height / 2 && (t = Number(n.dataset.pg) || t);
    }),
    t
  );
}
function _we58PvSoon() {
  (cancelAnimationFrame(WE58Z.pvRaf),
    (WE58Z.pvRaf = requestAnimationFrame(function () {
      WE58Z.ov && _we58PvDraw(!1);
    })));
}
function _we58PagesInfo() {
  const e = document.getElementById("wePaper"),
    t = _weDoc(),
    n = _wePage(),
    o = we.zoom || 1,
    a = n.w * WE_PX * o,
    i = n.h * WE_PX * o,
    s = i + 18,
    r = Math.max(1, we.pages || 1),
    l = _weZ(),
    c = e.getBoundingClientRect(),
    u = Array.prototype.slice.call(t.children),
    d = u.map(function (e) {
      const t = e.getBoundingClientRect();
      return { t: (t.top - c.top) / l, b: (t.bottom - c.top) / l, abs: "absolute" === getComputedStyle(e).position };
    }),
    w = [];
  for (let e = 0; e < r; e++) w.push([]);
  return (
    u.forEach(function (e, t) {
      const n = d[t],
        o = Math.max(0, Math.min(r - 1, Math.floor(n.t / s))),
        a = Math.max(o, Math.min(r - 1, Math.floor(Math.max(n.t, n.b - 1) / s)));
      for (let e = o; e <= a; e++) w[e].push(t);
    }),
    { W: a, H: i, u: s, P: r, r: o, kids: u, rects: d, pages: w, cs: getComputedStyle(t), paper: e, doc: t, sheets: document.getElementById("weSheets") }
  );
}
function _we58PvWrap() {
  const e = document.getElementById("wordEd"),
    t = document.createElement("div");
  return (
    (t.id = "wordEd"),
    (t.className =
      Array.prototype.filter
        .call(e.classList, function (e) {
          return !/^we58-(pv|peek)/.test(e);
        })
        .join(" ") + " we58-pvroot"),
    t
  );
}
function _we58PageEl(e, t) {
  const n = e.W,
    o = e.H,
    a = e.u,
    i = e.paper,
    s = e.sheets,
    r = document.createElement("div");
  ((r.id = "wePaper"),
    (r.className = i.className),
    r.setAttribute("style", i.getAttribute("style") || ""),
    (r.style.width = n + "px"),
    (r.style.height = o + "px"),
    (r.style.minHeight = "0"),
    (r.style.position = "relative"),
    (r.style.overflow = "hidden"),
    (r.style.transform = ""));
  const l = document.createElement("div");
  ((l.id = "weSheets"), (l.className = s ? s.className : "we-sheets"));
  const c = s && s.querySelector('.we-sheet[data-pg="' + (t + 1) + '"]');
  if (c) {
    const e = c.cloneNode(!0);
    ((e.style.top = "0px"), l.appendChild(e));
  }
  r.appendChild(l);
  const u = e.pages[t] || [];
  if (u.length) {
    const n = e.rects[u[0]].t - t * a,
      o = document.createElement("div");
    ((o.id = "weDoc"),
      (o.className = e.doc.className),
      (o.style.cssText =
        "position:absolute;left:0;right:0;top:" +
        n.toFixed(2) +
        "px;padding:0 " +
        e.cs.paddingRight +
        " 0 " +
        e.cs.paddingLeft +
        ";min-height:0;margin:0;display:flow-root"),
      u.forEach(function (i, s) {
        const r = e.kids[i].cloneNode(!0);
        (r.removeAttribute("id"),
          0 === s && (r.style.marginTop = "0px"),
          e.rects[i].abs && (r.style.top = (e.rects[i].t - t * a - n).toFixed(1) + "px"),
          o.appendChild(r));
      }),
      r.appendChild(o));
  }
  return r;
}
function _we58PvDraw(e) {
  if (!we || !WE58Z.ov) return;
  const t = document.getElementById("wordEd"),
    n = document.getElementById("weScroll");
  (document.getElementById("wePaper"), _weDoc());
  let o = document.getElementById("we58Pv");
  if (!o) {
    ((o = document.createElement("div")),
      (o.id = "we58Pv"),
      (o.className = "we58-pv"),
      o.setAttribute("role", "region"),
      o.setAttribute("aria-label", "Pages side by side. Choose a page to write on it."),
      n.insertBefore(o, n.firstChild));
    const e = o.attachShadow({ mode: "open" });
    (e.addEventListener("click", _we58PvClick), e.addEventListener("keydown", _we58PvKey));
  }
  t.classList.remove("we58-pvon");
  const a = _we58PagesInfo(),
    i = a.W,
    s = a.H,
    r = a.P,
    l = _we58PvWrap(),
    c = document.createElement("div");
  ((c.className = "we58-pvgrid"), l.appendChild(c));
  for (let e = 0; e < r; e++) {
    const t = document.createElement("div");
    ((t.className = "we58-pvtile"),
      t.setAttribute("role", "button"),
      (t.tabIndex = -1),
      (t.dataset.pg = String(e + 1)),
      t.setAttribute("aria-label", "Page " + (e + 1) + " of " + r));
    const n = document.createElement("div");
    ((n.className = "we58-pvscale"),
      (n.style.width = i + "px"),
      (n.style.height = s + "px"),
      n.appendChild(_we58PageEl(a, e)),
      t.appendChild(n),
      c.appendChild(t));
  }
  if (
    ((o.shadowRoot.adoptedStyleSheets = _we58PvSheets()),
    o.shadowRoot.replaceChildren(l),
    (WE58Z.ov.W = i),
    (WE58Z.ov.H = s),
    (WE58Z.ov.P = r),
    t.classList.add("we58-pvon"),
    _we58PvScale(),
    e)
  ) {
    const e = o.shadowRoot.querySelector('.we58-pvtile[data-pg="' + Math.min(r, WE58Z.ov.cur || 1) + '"]') || o.shadowRoot.querySelector(".we58-pvtile");
    if (e) {
      ((e.tabIndex = 0), (n.scrollTop = 0), (n.scrollTop += (e.getBoundingClientRect().top - n.getBoundingClientRect().top - 16) / _vz()));
      try {
        e.focus({ preventScroll: !0 });
      } catch (e) {}
    }
  } else {
    const e = o.shadowRoot.querySelector('.we58-pvtile[data-pg="' + Math.min(r, WE58Z.ov.cur || 1) + '"]');
    e && (e.tabIndex = 0);
  }
}
function _we58PvScale() {
  const e = document.getElementById("we58Pv"),
    t = WE58Z.ov;
  if (!e || !t || !t.W) return;
  const n = document.getElementById("weScroll"),
    o = n.clientWidth,
    a = n.clientHeight,
    i = Math.max(1, Math.min(6, (we.z58 && we.z58.n) || 2));
  let s, r;
  (t.p
    ? ((s = t.p / 100 / ((we.zoom || 1) * _we58K())), (r = Math.max(1, Math.floor((o - 48 + 20) / (t.W * s + 20)))))
    : ((s = Math.min((o - 48 - 20 * (i - 1)) / i / t.W, (a - 40) / t.H)), (r = i)),
    (s = Math.max(0.02, s)),
    (t.s = s));
  const l = Math.round(t.W * s),
    c = Math.round(t.H * s),
    u = e.shadowRoot.querySelector(".we58-pvgrid");
  u &&
    ((u.style.gridTemplateColumns = "repeat(" + Math.min(r, t.P) + ", " + l + "px)"),
    (t.across = Math.min(r, t.P)),
    e.shadowRoot.querySelectorAll(".we58-pvtile").forEach(function (e) {
      ((e.style.width = l + "px"),
        (e.style.height = c + "px"),
        (e.style.containIntrinsicSize = l + "px " + c + "px"),
        (e.firstChild.style.transform = "scale(" + s.toFixed(5) + ")"));
    }),
    _we58ZShow());
}
function _we58PvClose(e) {
  const t = document.getElementById("wordEd"),
    n = document.getElementById("we58Pv");
  (t && t.classList.remove("we58-pvon"), n && n.shadowRoot && n.shadowRoot.replaceChildren());
  const o = WE58Z.ov;
  if (((WE58Z.ov = null), !e && o && we && we.z58 && "pages" === we.z58.m)) {
    const e = we.z58.back || { m: "width", p: 100 };
    ((we.z58 = { m: e.m, p: e.p, doc: we.docId }), _weFit());
  }
  return o;
}
function _we58PvGo(e, t, n) {
  if (!we) return;
  const o = (we.z58 && we.z58.back) || { m: "width", p: 100 };
  (_we58PvClose(!0), (we.z58 = { m: o.m, p: o.p, doc: we.docId }), _weFit());
  const a = document.getElementById("weScroll"),
    i = document.querySelector('#weSheets .we-sheet[data-pg="' + e + '"]');
  if (!i) return void _weFocusDoc();
  const s = a.getBoundingClientRect(),
    r = i.getBoundingClientRect();
  ((a.scrollTop += (r.top + n * r.height - (s.top + s.height / 3)) / _vz()),
    r.width > s.width && (a.scrollLeft += (r.left + t * r.width - (s.left + s.width / 2)) / _vz()));
  const l = i.getBoundingClientRect(),
    c = l.left + t * l.width,
    u = l.top + n * l.height;
  let d = null;
  if (document.caretRangeFromPoint) d = document.caretRangeFromPoint(c, u);
  else if (document.caretPositionFromPoint) {
    const e = document.caretPositionFromPoint(c, u);
    e && ((d = document.createRange()), d.setStart(e.offsetNode, e.offset));
  }
  const w = _weDoc();
  if (
    d &&
    (function (e) {
      const t = e && (1 === e.nodeType ? e : e.parentElement);
      return !!(t && w.contains(t) && t !== w && t.closest(".we-p") && t.isContentEditable);
    })(d.startContainer)
  ) {
    const e = window.getSelection();
    (e.removeAllRanges(), e.addRange(d), _weKeep());
    try {
      w.focus({ preventScroll: !0 });
    } catch (e) {}
  } else {
    const e = Array.prototype.filter.call(w.children, function (e) {
        return e.classList.contains("we-p") && e.isContentEditable;
      }),
      t = e.filter(function (e) {
        const t = e.getBoundingClientRect();
        return t.bottom > l.top + 2 && t.top < l.bottom - 2;
      }),
      n = t.filter(function (e) {
        return e.getBoundingClientRect().top >= u - 2;
      }),
      o =
        n[0] ||
        t[t.length - 1] ||
        e.find(function (e) {
          return e.getBoundingClientRect().top >= l.top;
        }),
      i = a.scrollTop;
    (o ? _weCaretAt(o, !0) : _weFocusDoc(), (a.scrollTop = i));
  }
  _we58ZSave();
}
function _we58PvClick(e) {
  const t = e.target.closest && e.target.closest(".we58-pvtile");
  if (!t) return;
  const n = t.getBoundingClientRect();
  _we58PvGo(Number(t.dataset.pg) || 1, n.width ? (e.clientX - n.left) / n.width : 0.5, n.height ? (e.clientY - n.top) / n.height : 0.1);
}
function _we58PvKey(e) {
  const t = e.target.closest && e.target.closest(".we58-pvtile"),
    n = WE58Z.ov;
  if (!t || !n) return;
  const o = Number(t.dataset.pg) || 1,
    a = n.across || 1;
  let i = null;
  if ("Escape" === e.key) {
    (e.preventDefault(), e.stopPropagation());
    const t = o;
    return (_we58PvClose(), void _we58PvGo2(t));
  }
  if ("Enter" === e.key || " " === e.key) return (e.preventDefault(), e.stopPropagation(), void _we58PvGo(o, 0.5, 0.08));
  if (
    ("ArrowRight" === e.key
      ? (i = o + 1)
      : "ArrowLeft" === e.key
        ? (i = o - 1)
        : "ArrowDown" === e.key
          ? (i = o + a)
          : "ArrowUp" === e.key
            ? (i = o - a)
            : "Home" === e.key
              ? (i = 1)
              : "End" === e.key && (i = n.P),
    null == i)
  )
    return;
  (e.preventDefault(), e.stopPropagation(), (i = Math.max(1, Math.min(n.P, i))));
  const s = document.getElementById("we58Pv").shadowRoot.querySelector('.we58-pvtile[data-pg="' + i + '"]');
  s && ((t.tabIndex = -1), (s.tabIndex = 0), (n.cur = i), s.focus());
}
function _we58PvGo2() {
  _weFocusDoc();
}

const WE58H = { part: "home", tab: "recent", q: "", list: null, pv: { k: 1, two: !1 }, narrow: !1 },
  WE58H_IC = {
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    home: '<path d="M4 10.5 12 4l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5.5h-5V20H5a1 1 0 0 1-1-1z"/>',
    new: '<path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5M12 11v6M9 14h6"/>',
    open: '<path d="M3.5 7A1.5 1.5 0 0 1 5 5.5h4l2 2h8A1.5 1.5 0 0 1 20.5 9v9a1.5 1.5 0 0 1-1.5 1.5H5A1.5 1.5 0 0 1 3.5 18z"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
    copy: '<path d="M5 4.5h11l3 3V19a.5.5 0 0 1-.5.5h-13A.5.5 0 0 1 5 19z"/><path d="M8 4.5V9h7V4.5M8 19.5v-6h8v6"/>',
    print: '<path d="M7 9V4.5h10V9"/><rect x="4" y="9" width="16" height="7.5" rx="1.5"/><path d="M7 14h10v6H7z"/>',
    share: '<path d="M14.5 5.5 19 10l-4.5 4.5"/><path d="M19 10h-7a7 7 0 0 0-7 7v1"/>',
    export: '<path d="M12 15V4M8 7.5l4-4 4 4"/><path d="M5 13v5.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V13"/>',
    close: '<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
    account: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5a7 7 0 0 1 14 0"/>',
    options: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6 18 18M6 18l1.4-1.4M16.6 7.4 18 6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    pin: '<path d="M14.5 4.5 19.5 9.5l-3 1-3.5 3.5-.5 4-2-2-4.5 4.5M8.5 13.5 6.5 11.5l4-.5L14 7.5z"/>',
    more: '<path d="m9 6 6 6-6 6"/>',
    check:
      '<path d="M9 4.5H6.5A1.5 1.5 0 0 0 5 6v13.5A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V6a1.5 1.5 0 0 0-1.5-1.5H15"/><path d="M9 3.5h6v2.5H9zM8.5 13l2.5 2.5 4.5-5"/>',
    pdf: '<path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5M8.5 16.5h7M8.5 13h7"/>',
    txt: '<path d="M13.5 3.5H7A1.5 1.5 0 0 0 5.5 5v14A1.5 1.5 0 0 0 7 20.5h10a1.5 1.5 0 0 0 1.5-1.5V8.5z"/><path d="M13.5 3.5v5h5M8.5 12h7M8.5 15h7M8.5 18h4"/>',
    prev: '<path d="m15 18-6-6 6-6"/>',
    next: '<path d="m9 6 6 6-6 6"/>',
  },
  WE58H_NAV = [
    ["home", "Home"],
    ["new", "New"],
    ["open", "Open"],
    "-",
    ["info", "Info"],
    ["copy", "Save a Copy"],
    ["print", "Print"],
    ["share", "Share"],
    ["export", "Export"],
    ["close", "Close"],
    "~",
    ["account", "Account"],
    ["options", "Options"],
  ];
function _we58hSvg(e) {
  return _we58Svg(WE58H_IC[e] || "");
}
function _we58hEsc(e) {
  return "function" == typeof _weEsc
    ? _weEsc(String(null == e ? "" : e))
    : String(null == e ? "" : e).replace(/[&<>"']/g, function (e) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[e];
      });
}
function _we58hFirst() {
  const e = String(("object" == typeof currentUser && currentUser && currentUser.name) || "").trim();
  return e ? e.split(/\s+/)[0] : "";
}
function _we58hInert(e) {
  const t = document.getElementById("wordEd"),
    n = document.getElementById("we58File");
  t &&
    Array.prototype.forEach.call(t.children, function (t) {
      if (e) {
        if (t === n || t.classList.contains("wx-page") || "toast" === t.id || t.inert) return;
        ((t.inert = !0), (t.dataset.we58inert = "1"));
      } else t.dataset.we58inert && ((t.inert = !1), delete t.dataset.we58inert);
    });
}
function _we58hView(e) {
  const t = document.getElementById("we58File");
  t && (t.dataset.view = WE58H.narrow ? e : "body");
}
function _we58hTpls() {
  const e = [];
  return (
    document.querySelectorAll(".w57-tpl").forEach(function (t) {
      const n = /weNew\((?:'([a-z0-9_-]*)')?\)/i.exec(t.getAttribute("onclick") || ""),
        o = t.querySelector("svg"),
        a = t.querySelector("strong");
      n &&
        a &&
        (e.some(function (e) {
          return e.id === (n[1] || "");
        }) ||
          e.push({ id: n[1] || "", name: a.textContent.trim(), label: t.getAttribute("aria-label") || a.textContent.trim(), svg: o ? o.outerHTML : "" }));
    }),
    e.some(function (e) {
      return "" === e.id;
    }) || e.unshift({ id: "", name: "Blank document", label: "Blank document", svg: "" }),
    e.forEach(function (e) {
      "" === e.id && ((e.name = "Blank document"), (e.svg = ""));
    }),
    e.sort(function (e, t) {
      return ("" === e.id ? 0 : 1) - ("" === t.id ? 0 : 1);
    }),
    e
  );
}
function _we58hTplCard(e) {
  return (
    '<button type="button" class="we58h-tpl" onclick="_we58NewFrom(\'' +
    _js(e.id) +
    '\')" aria-label="New: ' +
    _we58hEsc(e.label) +
    '"><span class="we58h-thumb' +
    ("" === e.id ? " blank" : "") +
    '" aria-hidden="true">' +
    (e.svg || "") +
    '</span><span class="we58h-tname">' +
    _we58hEsc(e.name) +
    "</span></button>"
  );
}
function _we58hHome() {
  const e = new Date().getHours(),
    t = _we58hFirst();
  return (
    '<h1 class="we58h-h1">' +
    ((e < 12 ? "Good morning" : e < 17 ? "Good afternoon" : "Good evening") + (t ? ", " + _we58hEsc(t) : "")) +
    '</h1><section class="we58h-sec" aria-labelledby="we58hNewT"><h2 class="we58h-h2" id="we58hNewT">New</h2><div class="we58h-tplrow">' +
    _we58hTpls().slice(0, 5).map(_we58hTplCard).join("") +
    '<button type="button" class="we58h-moretpl" onclick="we58File(\'new\')"><span>More templates</span>' +
    _we58hSvg("more") +
    "</button></div></section>" +
    _we58hFiles()
  );
}
function _we58hNew() {
  const e = _we58hTpls();
  return (
    '<h1 class="we58h-h1">New</h1><label class="we58h-search wide">' +
    _we58hSvg("search") +
    '<input type="search" id="we58hTq" placeholder="Search for a template" aria-label="Search for a template" oninput="_we58hTplFind(this.value)"></label><div class="we58h-tplgrid" id="we58hTpls">' +
    e.map(_we58hTplCard).join("") +
    '</div><p class="we58h-note" id="we58hTnone" hidden>No template has that name.</p><p class="we58h-note">A new document is kept in Your documents on this ' +
    _we58hEsc(_deviceWord()) +
    " as you type.</p>"
  );
}
function _we58hTplFind(e) {
  e = String(e || "")
    .trim()
    .toLowerCase();
  let t = 0;
  document.querySelectorAll("#we58hTpls .we58h-tpl").forEach(function (n) {
    const o = !e || -1 !== n.textContent.toLowerCase().indexOf(e);
    ((n.hidden = !o), o && t++);
  });
  const n = document.getElementById("we58hTnone");
  n && (n.hidden = t > 0);
}
function _we58hOpen() {
  return (
    '<h1 class="we58h-h1">Open</h1><div class="we58h-open2"><div class="we58h-places" role="list" aria-label="Places"><div class="we58h-place on" role="listitem">' +
    _we58hSvg("open") +
    "<span><strong>Your documents</strong><small>Kept on this " +
    _we58hEsc(_deviceWord()) +
    '</small></span></div><button type="button" class="we58h-place" onclick="we58FileClose(); document.getElementById(\'weFileInput\').click()">' +
    _we58hSvg("new") +
    "<span><strong>Browse</strong><small>A Word file (.docx or .doc) on this " +
    _we58hEsc(_deviceWord()) +
    '</small></span></button></div><div class="we58h-opencol">' +
    _we58hFiles(!0) +
    "</div></div>"
  );
}
function _we58hFiles(e) {
  const t = function (e, t) {
    return (
      '<button type="button" role="tab" class="we58h-tab" id="we58hTab-' +
      e +
      '" aria-selected="' +
      (WE58H.tab === e) +
      '" tabindex="' +
      (WE58H.tab === e ? 0 : -1) +
      '" onclick="_we58hTab(\'' +
      _js(e) +
      "')\">" +
      t +
      "</button>"
    );
  };
  return (
    '<section class="we58h-files" aria-label="Your documents"><div class="we58h-ftop"><div class="we58h-tabs" role="tablist" aria-label="Your documents">' +
    t("recent", "Recent") +
    t("pinned", "Pinned") +
    '</div><label class="we58h-search">' +
    _we58hSvg("search") +
    '<input type="search" id="we58hQ" placeholder="Search" aria-label="Search your documents" value="' +
    _we58hEsc(WE58H.q) +
    '" oninput="WE58H.q = this.value; _we58hDraw()"></label></div><div class="we58h-table" role="table" aria-label="Your documents"><div class="we58h-thead" role="row"><span role="columnheader">Name</span><span role="columnheader">Date modified</span><span role="columnheader" class="we58h-sr">Pin</span></div><div id="we58hRows" role="rowgroup"><p class="we58h-note">Looking…</p></div></div>' +
    (e
      ? ""
      : '<p class="we58h-note">The newest documents are kept on this ' +
        _we58hEsc(_deviceWord()) +
        " only. They stay when you log out; a Word file you saved stays where you saved it.</p>") +
    "</section>"
  );
}
function _we58hTab(e) {
  ((WE58H.tab = e),
    document.querySelectorAll("#we58File .we58h-tab").forEach(function (t) {
      const n = t.id === "we58hTab-" + e;
      (t.setAttribute("aria-selected", String(n)), (t.tabIndex = n ? 0 : -1));
    }),
    _we58hDraw());
}
function _we58hRows() {
  if (((WE58H.list = null), "function" != typeof _w57All)) return ((WE58H.list = []), void _we58hDraw());
  _w57All().then(function (e) {
    const t = "function" == typeof _weSessionId ? _weSessionId() : "";
    ((WE58H.list = e.filter(function (e) {
      return e.dirty || e.savedAt || e.id === t;
    })),
      (WE58H.open = t),
      _we58hDraw());
  });
}
function _we58hDraw() {
  const e = document.getElementById("we58hRows");
  if (!e) return;
  if (!WE58H.list) return void (e.innerHTML = '<p class="we58h-note">Looking…</p>');
  const t = _we58Store().pins,
    n = String(WE58H.q || "")
      .trim()
      .toLowerCase();
  let o = WE58H.list.slice();
  ("pinned" === WE58H.tab &&
    (o = o.filter(function (e) {
      return -1 !== t.indexOf(e.id);
    })),
    n &&
      (o = o.filter(function (e) {
        return (
          -1 !==
          String(e.name || "Untitled document")
            .toLowerCase()
            .indexOf(n)
        );
      })),
    o.sort(function (e, n) {
      return (-1 !== t.indexOf(n.id)) - (-1 !== t.indexOf(e.id)) || (n.at || 0) - (e.at || 0);
    }),
    o.length
      ? (e.innerHTML = o
          .map(function (e) {
            const n = _we58hEsc(e.id),
              o = String(e.name || "Untitled document") + (e.isNew ? "" : ".docx"),
              a = -1 !== t.indexOf(e.id),
              i = e.id === WE58H.open,
              s = i
                ? "Open now"
                : (e.dirty || !e.savedAt ? "Kept on this " + _deviceWord() + ", not saved as a file yet" : "Saved as a Word file") +
                  (e.words ? " · " + Number(e.words).toLocaleString() + (1 === e.words ? " word" : " words") : "");
            return (
              '<div class="we58h-row" role="row"><button type="button" class="we58h-rmain" role="cell" onclick="' +
              (i ? "we58FileClose()" : "_we58OpenKept('" + _js(n) + "')") +
              '" aria-label="' +
              _we58hEsc(o) +
              ": " +
              _we58hEsc(s) +
              '"><span class="we58h-ric" aria-hidden="true">' +
              _we58Mark() +
              '</span><span class="we58h-rtxt"><strong>' +
              _we58hEsc(o) +
              "</strong><small>" +
              _we58hEsc(s) +
              '</small></span></button><span class="we58h-rdate" role="cell">' +
              _we58hEsc(e.at ? _we58hWhen(e.at) : "") +
              '</span><span role="cell" class="we58h-rpin"><button type="button" class="we58h-pin" data-id="' +
              n +
              '" aria-pressed="' +
              a +
              '" aria-label="' +
              (a ? "Unpin " : "Pin ") +
              _we58hEsc(o) +
              '" title="' +
              (a ? "Unpin" : "Pin to the list") +
              '" onclick="_we58hPin(\'' +
              _js(n) +
              "')\">" +
              _we58hSvg("pin") +
              "</button></span></div>"
            );
          })
          .join(""))
      : (e.innerHTML =
          '<p class="we58h-note">' +
          (n ? "No document has that name." : "pinned" === WE58H.tab ? "Pin a document from Recent" : "Nothing is kept here yet.") +
          "</p>"));
}
function _we58hPin(e) {
  const t = _we58Store(),
    n = t.pins.indexOf(e);
  (-1 === n ? t.pins.push(e) : t.pins.splice(n, 1), _we58StoreSave(t), _we58hDraw());
  const o = Array.prototype.find.call(document.querySelectorAll("#we58hRows .we58h-pin"), function (t) {
    return t.dataset.id === e;
  });
  o && o.focus();
}
function _we58hInfo() {
  const e = _we58Counts(),
    t = _wePage(),
    n = function (e) {
      return ((e / 72) * 2.54).toFixed(1).replace(/\.0$/, "") + " cm";
    },
    o =
      Math.abs(t.w - 595.3) < 3 || Math.abs(t.h - 595.3) < 3
        ? "A4"
        : Math.abs(t.w - 612) < 3 || Math.abs(t.h - 612) < 3
          ? Math.max(t.w, t.h) > 900
            ? "Legal"
            : "Letter"
          : n(t.w) + " × " + n(t.h),
    a = function (e, t, n) {
      return '<div class="we58h-prow"><span>' + e + "</span><b" + (n ? ' id="' + n + '"' : "") + ">" + t + "</b></div>";
    },
    i = String(("object" == typeof currentUser && currentUser && currentUser.name) || "").trim(),
    s = we.isNew
      ? "Your documents, on this " + _deviceWord()
      : "Opened from a Word file; your changes are a new copy in Your documents, on this " + _deviceWord(),
    r = function (e, t, n, o) {
      return (
        '<button type="button" class="we58h-big" onclick="' +
        o +
        '"><span class="we58h-bigic" aria-hidden="true">' +
        e +
        '</span><span class="we58h-bigt"><strong>' +
        t +
        "</strong><small>" +
        n +
        "</small></span></button>"
      );
    };
  return (
    '<h1 class="we58h-h1">Info</h1><div class="we58h-doc"><span class="we58h-docic" aria-hidden="true">' +
    _we58Mark() +
    '</span><span><strong class="we58h-docname">' +
    _we58hEsc(we.name || "Untitled document") +
    (we.isNew ? "" : ".docx") +
    "</strong><small>" +
    _we58hEsc(s) +
    '</small></span></div><div class="we58h-info2"><div class="we58h-bigs">' +
    r(
      '<svg viewBox="0 0 24 24" class="wi" aria-hidden="true">' + WE58I.spell + "</svg>",
      "Check for Issues",
      "Pictures, headings, tables, pale words, links",
      "we58Check()",
    ) +
    r('<svg viewBox="0 0 24 24" class="wi" aria-hidden="true">' + WE58I.save + "</svg>", "Save a Copy", "A Word file, to send or print", "we58File('copy')") +
    r(
      '<svg viewBox="0 0 24 24" class="wi" aria-hidden="true">' + WE58I.design + "</svg>",
      "Page Setup",
      "Paper " + o + (t.w > t.h ? ", sideways" : "") + "; margins " + n(t.mt) + ", " + n(t.mr) + ", " + n(t.mb) + ", " + n(t.ml) + ".",
      "we58FileClose(); weTab('layout')",
    ) +
    '</div><aside class="we58h-props" aria-label="Properties"><h2 class="we58h-h3">Properties</h2>' +
    ("print" === (we.view || "print") ? a("Pages", (we.pages || 1).toLocaleString()) : "") +
    a("Words", e.words.toLocaleString()) +
    a("Characters", e.chars.toLocaleString()) +
    a("Paragraphs", e.paras.toLocaleString()) +
    a("Tables", e.tables) +
    a("Pictures", e.pics) +
    a("Total editing time", "…", "we58hEdit") +
    '<div class="we58h-prow"><span>Title</span><input type="text" id="we58hTitle" class="we58h-pin2" value="' +
    _we58hEsc(we.name || "") +
    '" maxlength="80" aria-label="Title" onchange="_we58hRename(this.value)"></div><h2 class="we58h-h3">Related dates</h2>' +
    a("Last modified", "…", "we58hMod") +
    a("Saved as a Word file", we.savedAt ? _we58hWhen(we.savedAt) : "Not yet") +
    '<h2 class="we58h-h3">Related people</h2><div class="we58h-person"><span class="we58h-ava" aria-hidden="true">' +
    _we58hEsc(_we58hIni(i)) +
    "</span><span><small>Author</small><strong>" +
    _we58hEsc(i || "You") +
    "</strong></span></div></aside></div>"
  );
}
function _we58hIni(e) {
  return e
    ? e
        .split(/\s+/)
        .map(function (e) {
          return e.charAt(0);
        })
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "?";
}
function _we58hWhen(e) {
  try {
    const t = new Date(e),
      n = "function" == typeof _chatDay ? _chatDay(e) : "",
      o = t.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
    return "Today" === n
      ? "Today, " + o
      : "Yesterday" === n
        ? "Yesterday, " + o
        : t.toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" }) + ", " + o;
  } catch (e) {
    return "";
  }
}
function _we58hRename(e) {
  if (!(e = String(e || "").trim()) || !we) return;
  weRename(e);
  try {
    _we58Title();
  } catch (e) {}
  const t = document.querySelector("#we58File .we58h-docname");
  t && (t.textContent = we.name + (we.isNew ? "" : ".docx"));
  const n = document.getElementById("weName");
  n && (n.value = we.name);
}
function _we58hInfoAsync() {
  const e = _we58EditMs(),
    t = document.getElementById("we58hEdit");
  t &&
    (t.textContent =
      e < 6e4
        ? "Less than a minute"
        : e < 36e5
          ? Math.round(e / 6e4) + " minute" + (1 === Math.round(e / 6e4) ? "" : "s")
          : (e / 36e5).toFixed(1).replace(/\.0$/, "") + " hours");
  const n = document.getElementById("we58hMod");
  if (n) {
    if ("function" != typeof _w57All) return void (n.textContent = "Today");
    _w57All().then(function (e) {
      const t = e.find(function (e) {
        return e.id === _weSessionId();
      });
      n.textContent = t && t.at ? _we58hWhen(t.at) : "Now";
    });
  }
}
function we58File(e) {
  if (!we) return;
  if (
    ("save" === e && (e = "copy"),
    WE58H_NAV.some(function (t) {
      return t[0] === e;
    }) || (e = "info"),
    "close" === e)
  )
    return (we58FileClose(), void weClose());
  if ("options" === e) return void we58Options();
  let t = document.getElementById("we58File");
  (t && !t.classList.contains("we58h") && (t.remove(), (t = null)),
    t ||
      ((t = document.createElement("div")),
      (t.id = "we58File"),
      (t.className = "we58-file we58h"),
      t.setAttribute("role", "dialog"),
      t.setAttribute("aria-modal", "true"),
      t.setAttribute("aria-label", "File"),
      (t.innerHTML =
        '<nav class="we58h-nav" aria-label="File"><button type="button" class="we58h-back" onclick="we58FileClose()" aria-label="Back to the document" title="Back to the document (Esc)">' +
        _we58hSvg("back") +
        '</button><div class="we58h-items">' +
        WE58H_NAV.map(function (e) {
          return "-" === e
            ? '<div class="we58h-sep" role="separator"></div>'
            : "~" === e
              ? '<div class="we58h-gap"></div>'
              : '<button type="button" class="we58h-item" data-part="' +
                e[0] +
                '" onclick="we58File(\'' +
                _js(e[0]) +
                "')\">" +
                _we58hSvg(e[0]) +
                "<span>" +
                e[1] +
                "</span></button>";
        }).join("") +
        '</div></nav><div class="we58h-mtop"><button type="button" class="we58h-mback" onclick="_we58hView(\'nav\')" aria-label="Back to File">' +
        _we58hSvg("back") +
        '<span>File</span></button></div><main class="we58h-main" id="we58FileBody" tabindex="-1"></main>'),
      t.addEventListener("keydown", function (e) {
        "Escape" === e.key &&
          (document.querySelector("#wordEd .wx-page[style*='flex']") ||
            (e.preventDefault(), e.stopPropagation(), WE58H.narrow && "body" === t.dataset.view ? _we58hView("nav") : we58FileClose()));
      }),
      document.getElementById("wordEd").appendChild(t)),
    (WE58H.part = e),
    (t.hidden = !1),
    _we58hInert(!0),
    _weKeep(),
    (WE58H.narrow = (document.getElementById("wordEd").clientWidth || innerWidth) < 760),
    t.classList.toggle("we58h-narrow", WE58H.narrow),
    t.querySelectorAll(".we58h-item").forEach(function (t) {
      t.dataset.part === e ? t.setAttribute("aria-current", "page") : t.removeAttribute("aria-current");
    }));
  const n = document.getElementById("we58FileBody");
  ((n.innerHTML = {
    home: _we58hHome,
    new: _we58hNew,
    open: _we58hOpen,
    info: _we58hInfo,
    copy: _we58hCopy,
    print: _we58hPrint,
    share: _we58hShare,
    export: _we58hExport,
    account: _we58hAccount,
  }[e]()),
    (n.scrollTop = 0),
    ("home" !== e && "open" !== e) || _we58hRows(),
    "print" === e && _we58hPreview(),
    "info" === e && _we58hInfoAsync(),
    _we58hView(WE58H.narrow && "nav" !== t.dataset.from && "info" === e ? "nav" : "body"),
    (t.dataset.from = ""),
    setTimeout(function () {
      const e = "nav" === t.dataset.view ? t.querySelector('.we58h-item[aria-current="page"]') || t.querySelector(".we58h-item") : n.querySelector("h1");
      if (e) {
        "H1" === e.tagName && (e.tabIndex = -1);
        try {
          e.focus({ preventScroll: !0 });
        } catch (e) {}
      }
    }, 30));
}

document.addEventListener(
  "click",
  function (e) {
    if (e.target.closest && e.target.closest("#we58File.we58h .we58h-item") && WE58H.narrow) {
      ((document.getElementById("we58File").dataset.from = "nav"),
        setTimeout(function () {
          _we58hView("body");
        }, 0));
    }
  },
  !0,
);
function we58FileClose() {
  const e = document.getElementById("we58File");
  (e && (e.hidden = !0), _we58hInert(!1), _we58hPvDrop(), _weBack(), _weFocusDoc());
}
document.addEventListener("keydown", function (e) {
  if (!(e.target.closest && e.target.closest("#we58File .we58h-tab")) || ("ArrowRight" !== e.key && "ArrowLeft" !== e.key)) return;
  e.preventDefault();
  const t = "recent" === WE58H.tab ? "pinned" : "recent";
  _we58hTab(t);
  const n = document.getElementById("we58hTab-" + t);
  n && n.focus();
});
const WE58T = { last: 0 };
function _we58EditMs() {
  const e = _we58Store(),
    t = we && we.docId && e.edit[we.docId];
  return (t && t.ms) || 0;
}
function we58Check() {
  if (!we) return;
  const e = _we58Issues();
  (_we58A11yShow(e),
    (WE58H.issues = e),
    _we58Modal("we58CheckBackdrop", "Check for Issues", function () {
      if (!e.length) return '<p class="we58h-ok">' + _we58Svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>') + "<span>No issues found</span></p>";
      const t = ["Error", "Warning", "Tip"]
        .map(function (t) {
          const n = e
            .map(function (e, n) {
              return e.kind === t
                ? '<li><button type="button" class="we58h-iss" onclick="_we58CheckGo(' +
                    _jn(n) +
                    ')"' +
                    (e.el ? "" : " disabled") +
                    "><strong>" +
                    _we58hEsc(e.what) +
                    "</strong><small>" +
                    _we58hEsc(e.fix) +
                    "</small></button></li>"
                : "";
            })
            .join("");
          return n ? '<h3 class="we58h-h3">' + { Error: "Errors", Warning: "Warnings", Tip: "Tips" }[t] + '</h3><ul class="we58h-isslist">' + n + "</ul>" : "";
        })
        .join("");
      return '<p class="we58h-note">' + e.length + (1 === e.length ? " thing" : " things") + " to look at. Choose one to go to it.</p>" + t;
    }));
}
function _we58Issues() {
  const e = _weDoc(),
    t = [],
    n = function (e, n, o, a) {
      t.push({ kind: e, what: n, fix: o, el: a });
    };
  e.querySelectorAll(".we-img, .we-pic").forEach(function (e, t) {
    "1" === e.dataset.dec58 ||
      _we58AltOf(e).trim() ||
      n("Error", "Picture " + (t + 1) + " has no alt text (words for people who can't see it)", "Choose it to describe it: say what it shows.", e);
  });
  let o = 0;
  return (
    e.querySelectorAll(":scope > .we-p").forEach(function (e) {
      const t = "function" == typeof _weOutline ? _weOutline(e) : null;
      if (null == t) return;
      const a = t + 1,
        i = e.textContent.replace(/[​\s]/g, "");
      (i
        ? o &&
          a > o + 1 &&
          n(
            "Warning",
            "“" + e.textContent.trim().slice(0, 60) + "” skips a heading level (Heading " + o + " to Heading " + a + ")",
            "Use Heading " + (o + 1) + " here, or the level above it.",
            e,
          )
        : n("Warning", "An empty heading", "Write its words, or make it Normal text.", e),
        i && (o = a));
    }),
    e.querySelectorAll(".we-tbl").forEach(function (e, t) {
      const o = e.querySelector("tr");
      !o ||
        e.querySelector("th") ||
        o.hasAttribute("data-head") ||
        e.hasAttribute("data-head") ||
        n("Warning", "Table " + (t + 1) + " has no header row", "Put the cursor in the table: Table Design, Header Row.", e);
    }),
    e.querySelectorAll("a[href]").forEach(function (e) {
      const t = e.textContent.trim().toLowerCase();
      /^(click here|here|link|this|read more|more)$/.test(t) &&
        n("Warning", "A link says only “" + e.textContent.trim() + "”", "Let its words say where it goes.", e);
    }),
    e.querySelectorAll("[style*='color']").forEach(function (e) {
      const t = getComputedStyle(e).color,
        o = /rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(t);
      if (!o || !e.textContent.trim()) return;
      const a = function (e) {
        return (e /= 255) <= 0.03928 ? e / 12.92 : Math.pow((e + 0.055) / 1.055, 2.4);
      };
      1.05 / (0.2126 * a(+o[1]) + 0.7152 * a(+o[2]) + 0.0722 * a(+o[3]) + 0.05) < 4.5 &&
        !e.closest("[data-checked58]") &&
        (e.setAttribute("data-checked58", "1"),
        n("Warning", "“" + e.textContent.trim().slice(0, 40) + "” is too pale to read on white", "Choose a darker colour for these words.", e));
    }),
    e.querySelectorAll("[data-checked58]").forEach(function (e) {
      e.removeAttribute("data-checked58");
    }),
    (we.name && !/^untitled/i.test(we.name)) || n("Tip", "The document has no title", "Give it a name: File, Info, Title.", null),
    t
  );
}
function _we58A11yShow(issues) {
  WX.easy = issues.filter(function (e) {
    return e.kind !== "Tip";
  }).length;
  wxPaint();
}

setInterval(function () {
  if (!we || !we.docId || Date.now() - WE58T.last > 6e4 || document.hidden) return;
  const e = document.getElementById("wordEd");
  if (!e || e.hidden) return;
  const t = _we58Store(),
    n = t.edit[we.docId] || { ms: 0 };
  ((n.ms = (n.ms || 0) + 3e4), (n.t = Date.now()), (t.edit[we.docId] = n), _we58StoreSave(t));
}, 3e4);
let _we58A11yT = 0;
function _we58A11ySoon() {
  (clearTimeout(_we58A11yT),
    (_we58A11yT = setTimeout(function () {
      if (we && !document.getElementById("wordEd").hidden)
        try {
          _we58A11yShow(_we58Issues());
        } catch (e) {}
    }, 1500)));
}
function _we58CheckGo(e) {
  const t = (WE58H.issues || [])[e];
  if (!t || !t.el || !t.el.isConnected) return;
  if ((_we58ModalClose("we58CheckBackdrop"), we58FileClose(), t.el.classList.contains("we-img") || t.el.classList.contains("we-pic")))
    return (t.el.scrollIntoView({ block: "center" }), void we58AltText(t.el));
  const n = document.getElementById("weScroll");
  n.scrollTop += (t.el.getBoundingClientRect().top - n.getBoundingClientRect().top - 80) / _vz();
  const o = t.el.closest(".we-p") || t.el;
  (o.classList && o.classList.contains("we-p") && _weCaretAt(o, !0),
    t.el.classList.add("we58h-flash"),
    setTimeout(function () {
      t.el.classList.remove("we58h-flash");
    }, 1600));
}
function _we58hTypes(e) {
  return (
    '<select id="we58hType" aria-label="Type of file">' +
    [
      ["docx", "Word Document (*.docx)"],
      ["pdf", "PDF (*.pdf)"],
      ["txt", "Plain Text (*.txt)"],
    ]
      .map(function (t) {
        return '<option value="' + t[0] + '"' + (t[0] === e ? " selected" : "") + ">" + t[1] + "</option>";
      })
      .join("") +
    "</select>"
  );
}

function _we58hSaveCopy(e) {
  const t = document.getElementById("we58hName"),
    n = document.getElementById("we58hType"),
    o = t ? String(t.value || "").trim() : "";
  (o && o !== we.name && _we58hRename(o), _we58hSaveAs(e || (n ? n.value : "docx")));
}
function _we58hSaveAs(e) {
  if ("txt" === e) {
    const e =
      Array.prototype.map
        .call(_weDoc().children, function (e) {
          return (e.innerText || "").replace(/​/g, "").replace(/\s+$/, "");
        })
        .join("\n\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim() + "\n";
    return (
      saveFileAs(new Blob([e], { type: "text/plain;charset=utf-8" }), (we.name || "Document") + ".txt"),
      showToast("Saved as plain text: only the words, without their look."),
      void we58FileClose()
    );
  }
  (we58FileClose(), "pdf" === e ? weSavePdf() : weSave());
}
function _we58hFileIc(e) {
  return "docx" === e
    ? _we58Mark()
    : '<svg viewBox="0 0 24 24" class="wi" aria-hidden="true">' + WE58I["pdf" === e ? "pdffile" : "txt" === e ? "txtfile" : "save"] + "</svg>";
}
function _we58hShare() {
  const e = function (e, t, n, o) {
    return (
      '<button type="button" class="we58h-big" onclick="' +
      o +
      '"><span class="we58h-bigic" aria-hidden="true">' +
      _we58hFileIc(e) +
      '</span><span class="we58h-bigt"><strong>' +
      t +
      "</strong><small>" +
      n +
      "</small></span></button>"
    );
  };
  return (
    '<h1 class="we58h-h1">Share</h1><p class="we58h-lead">Write makes the file, then your ' +
    _we58hEsc(_deviceWord()) +
    ' shows where to send it (a message, an email, a drive).</p><div class="we58h-bigs">' +
    e("docx", "Share as a Word file", "Opens in Word and Google Docs", "_we58hSaveAs('docx')") +
    e("pdf", "Share as a PDF", "Looks the same everywhere", "_we58hSaveAs('pdf')") +
    "</div>"
  );
}
function _we58hExport() {
  const e = function (e, t, n, o) {
    return (
      '<button type="button" class="we58h-big" onclick="' +
      o +
      '"><span class="we58h-bigic" aria-hidden="true">' +
      _we58hFileIc(e) +
      '</span><span class="we58h-bigt"><strong>' +
      t +
      "</strong><small>" +
      n +
      "</small></span></button>"
    );
  };
  return (
    '<h1 class="we58h-h1">Export</h1><h2 class="we58h-h2">Create a PDF</h2><div class="we58h-bigs">' +
    e("pdf", "Create a PDF", "Keeps the look of the pages: their fonts, pictures and page numbers.", "_we58hSaveAs('pdf')") +
    '</div><h2 class="we58h-h2">Change the file type</h2><div class="we58h-bigs">' +
    e("docx", "Word Document (.docx)", "The usual Word file.", "_we58hSaveAs('docx')") +
    e("pdf", "PDF (.pdf)", "For sending and printing.", "_we58hSaveAs('pdf')") +
    e("txt", "Plain Text (.txt)", "Only the words: no fonts, pictures or tables.", "_we58hSaveAs('txt')") +
    "</div>"
  );
}
function _we58hPrint() {
  const e = _wePage(),
    t = e.w > e.h,
    n =
      Object.keys(WE_PAPERS).find(function (t) {
        const n = WE_PAPERS[t];
        return Math.abs(Math.min(e.w, e.h) - n[0]) < 2 && Math.abs(Math.max(e.w, e.h) - n[1]) < 2;
      }) || "",
    o =
      Object.keys(WE_MARGINS).find(function (t) {
        const n = WE_MARGINS[t];
        return Math.abs(n[0] - e.mt) < 1 && Math.abs(n[1] - e.mr) < 1 && Math.abs(n[2] - e.mb) < 1 && Math.abs(n[3] - e.ml) < 1;
      }) || "",
    a = function (e, t, n, o, a) {
      return (
        '<label class="we58h-lab" for="' +
        e +
        '">' +
        t +
        '</label><select id="' +
        e +
        '" onchange="' +
        a +
        '">' +
        (o ? "" : '<option value="" selected>As the document has it</option>') +
        n
          .map(function (e) {
            return '<option value="' + e[0] + '"' + (e[0] === o ? " selected" : "") + ">" + e[1] + "</option>";
          })
          .join("") +
        "</select>"
      );
    };
  return (
    '<h1 class="we58h-h1">Print</h1><div class="we58h-print"><div class="we58h-pset"><button type="button" class="we58h-printbtn" onclick="we58PrintPages()"><svg viewBox="0 0 24 24" class="wi" aria-hidden="true">' +
    WE58I.print +
    '</svg><span>Print</span></button><p class="we58h-note">Choose the printer, copies and pages next</p><h2 class="we58h-h3">Settings</h2>' +
    a(
      "we58hOri",
      "Orientation",
      [
        ["portrait", "Portrait"],
        ["landscape", "Landscape"],
      ],
      t ? "landscape" : "portrait",
      "weOrient(this.value); _we58hPreviewSoon()",
    ) +
    a(
      "we58hSize",
      "Paper",
      Object.keys(WE_PAPERS).map(function (e) {
        const t = WE_PAPERS[e];
        return [e, e + " (" + ((t[0] / 72) * 2.54).toFixed(1) + " × " + ((t[1] / 72) * 2.54).toFixed(1) + " cm)"];
      }),
      n,
      "wePaperSize(this.value); _we58hPreviewSoon()",
    ) +
    a(
      "we58hMar",
      "Margins",
      Object.keys(WE_MARGINS).map(function (e) {
        return [e, e];
      }),
      o,
      "weMargins(this.value); _we58hPreviewSoon()",
    ) +
    '</div><div class="we58h-pview"><div class="we58h-pvbox" id="we58hPv" role="img" aria-label="Print preview"></div><div class="we58h-pvbar"><button type="button" class="we58h-pvb" id="we58hPvPrev" aria-label="Previous page" onclick="_we58hPvGo(-1)">' +
    _we58hSvg("prev") +
    '</button><span class="we58h-pvpg"><input type="number" id="we58hPvN" min="1" value="1" aria-label="Page" onchange="_we58hPvGo(0, Number(this.value))"><span id="we58hPvOf">of 1</span></span><button type="button" class="we58h-pvb" id="we58hPvNext" aria-label="Next page" onclick="_we58hPvGo(1)">' +
    _we58hSvg("next") +
    '</button><span class="we58h-pvsp"></span><button type="button" class="we58h-pvtwo" id="we58hPvTwo" aria-pressed="false" onclick="WE58H.pv.two = !WE58H.pv.two; _we58hPreview()">Two pages</button></div></div></div>'
  );
}

let _we58hPvT = 0;
function _we58hPreviewSoon() {
  (clearTimeout(_we58hPvT), (_we58hPvT = setTimeout(_we58hPreview, 250)));
}
function _we58hPreview() {
  const e = document.getElementById("we58hPv");
  if (!e || !we) return;
  const t = we.view || "print";
  ("print" !== t && weView("print"), WE58Z.ov && _we58PvClose(), (WE58Z.forceR = 1), _weFit());
  const n = _we58PagesInfo();
  ((WE58H.pvInfo = n), delete WE58Z.forceR);
  const o = n.P;
  ((WE58H.pv.k = Math.max(1, Math.min(o, WE58H.pv.k || 1))), e.shadowRoot || e.attachShadow({ mode: "open" }));
  const a = WE58H.pv.two && o > 1,
    i = a ? (WE58H.pv.k % 2 ? WE58H.pv.k : WE58H.pv.k - 1) : WE58H.pv.k,
    s = e.clientWidth - 40,
    r = e.clientHeight - 40,
    l = a ? 2 : 1,
    c = Math.max(0.05, Math.min((s - 20 * (l - 1)) / l / n.W, r / n.H)),
    u = _we58PvWrap(),
    d = document.createElement("div");
  d.className = "we58-prow";
  for (let e = i; e < i + l && e <= o; e++) {
    const t = document.createElement("div");
    ((t.className = "we58-prpage"), (t.style.width = Math.round(n.W * c) + "px"), (t.style.height = Math.round(n.H * c) + "px"));
    const o = document.createElement("div");
    ((o.className = "we58-pvscale"),
      (o.style.width = n.W + "px"),
      (o.style.height = n.H + "px"),
      (o.style.transform = "scale(" + c.toFixed(5) + ")"),
      o.appendChild(_we58PageEl(n, e - 1)),
      t.appendChild(o),
      d.appendChild(t));
  }
  (u.appendChild(d),
    (e.shadowRoot.adoptedStyleSheets = _we58PvSheets().concat([_we58hPvCss()])),
    e.shadowRoot.replaceChildren(u),
    "print" !== t ? weView(t) : _weFit());
  const w = document.getElementById("we58hPvN"),
    p = document.getElementById("we58hPvOf");
  (w && ((w.max = String(o)), (w.value = String(WE58H.pv.k))), p && (p.textContent = "of " + o));
  const h = document.getElementById("we58hPvPrev"),
    f = document.getElementById("we58hPvNext"),
    m = document.getElementById("we58hPvTwo");
  (h && (h.disabled = i <= 1),
    f && (f.disabled = i + l > o),
    m && (m.setAttribute("aria-pressed", String(!!WE58H.pv.two)), (m.hidden = o < 2)),
    e.setAttribute("aria-label", "Print preview: page " + WE58H.pv.k + " of " + o));
}
let _we58hPvSheet = null;
function _we58hPvCss() {
  return (
    _we58hPvSheet ||
      ((_we58hPvSheet = new CSSStyleSheet()),
      _we58hPvSheet.replaceSync(
        ".we58-prow{display:flex;justify-content:center;align-items:flex-start;gap:20px;padding:20px}.we58-prpage{position:relative;overflow:hidden;background:#FFFFFF;box-shadow:0 0 0 1px rgba(0,0,0,.08),0 2px 8px rgba(0,0,0,.16)}",
      )),
    _we58hPvSheet
  );
}
function _we58hPvGo(e, t) {
  const n = (WE58H.pvInfo && WE58H.pvInfo.P) || 1,
    o = WE58H.pv.two ? 2 : 1;
  ((WE58H.pv.k = Math.max(1, Math.min(n, t || (WE58H.pv.k || 1) + e * o))), _we58hPreview());
}
function _we58hPvDrop() {
  const e = document.getElementById("we58hPv");
  e && e.shadowRoot && e.shadowRoot.replaceChildren();
}
function we58PrintPages() {
  if (!we) return;
  const e = we.view || "print";
  ("print" !== e && weView("print"), WE58Z.ov && _we58PvClose());
  const t = _wePage();
  ((WE58Z.forceR = 1), _weFit());
  const n = _we58PagesInfo();
  delete WE58Z.forceR;
  let o = document.getElementById("we58Print");
  (o && o.remove(), (o = document.createElement("div")), (o.id = "we58Print"), o.setAttribute("aria-hidden", "true"), document.body.appendChild(o));
  const a = o.attachShadow({ mode: "open" }),
    i = _we58PvWrap();
  for (let e = 0; e < n.P; e++) {
    const t = document.createElement("div");
    ((t.className = "we58-prsheet"), t.appendChild(_we58PageEl(n, e)), i.appendChild(t));
  }
  const s = new CSSStyleSheet();
  (s.replaceSync(
    ".we58-prsheet{position:relative;width:" +
      n.W.toFixed(2) +
      "px;height:" +
      (n.H - 1).toFixed(2) +
      "px;overflow:hidden;break-after:page;page-break-after:always}.we58-prsheet:last-child{break-after:auto;page-break-after:auto}.we58-prsheet #wePaper{box-shadow:none!important;margin:0!important}.we58-prsheet .we-sheet{box-shadow:none!important}",
  ),
    (a.adoptedStyleSheets = _we58PvSheets().concat([s])),
    a.replaceChildren(i));
  let r = document.getElementById("we58PrintCss");
  (r || ((r = document.createElement("style")), (r.id = "we58PrintCss"), document.head.appendChild(r)),
    (r.textContent =
      "@media print{@page{size:" +
      t.w.toFixed(1) +
      "pt " +
      t.h.toFixed(1) +
      "pt;margin:0}html.we58-printing,html.we58-printing body{zoom:1!important;background:#FFFFFF!important;margin:0!important;padding:0!important;height:auto!important;overflow:visible!important}html.we58-printing body>*:not(#we58Print){display:none!important}html.we58-printing #we58Print{display:block!important}}#we58Print{display:none}"),
    document.documentElement.classList.add("we58-printing"));
  let l = !1;
  const c = function () {
    if (l) return;
    ((l = !0), document.documentElement.classList.remove("we58-printing"));
    const t = document.getElementById("we58Print");
    (t && t.remove(), we && ("print" !== e ? weView(e) : _weFit()));
  };
  (window.addEventListener("afterprint", c, { once: !0 }),
    setTimeout(function () {
      try {
        window.print();
      } catch (e) {}
      setTimeout(function () {
        (window.matchMedia && window.matchMedia("print").matches) || c();
      }, 1500);
    }, 80));
}
function _we58hAccount() {
  const e = String(("object" == typeof currentUser && currentUser && currentUser.name) || "").trim(),
    t = "function" == typeof _isProPlan && currentUser && _isProPlan(currentUser.plan) ? "Scholar" : "Free";
  return (
    '<h1 class="we58h-h1">Account</h1><div class="we58h-acc"><section><h2 class="we58h-h3">User information</h2><div class="we58h-person big"><span class="we58h-ava" aria-hidden="true">' +
    _we58hEsc(_we58hIni(e)) +
    "</span><span><strong>" +
    _we58hEsc(e || "You") +
    '</strong><small>Signed in to Academic-Home</small></span></div><p class="we58h-note">Your name goes on your documents as their author.</p></section><section><h2 class="we58h-h3">Product information</h2><div class="we58h-prod"><span class="we58h-prodic" aria-hidden="true">' +
    _we58Mark() +
    "</span><span><strong>Write</strong><small>Part of Academic-Home " +
    _we58hEsc("undefined" != typeof APP_VERSION ? APP_VERSION : "5.8") +
    " · Your plan: " +
    t +
    '</small></span></div><p class="we58h-note">Word files (.docx), kept on this device' +
    "</p></section></div>"
  );
}
function we58Options() {
  if (!we) return;
  const e = document.getElementById("wordEd");
  let t = "1",
    n = "";
  try {
    ((t = "0" === localStorage.getItem("mc_we58_mini") ? "0" : "1"), (n = localStorage.getItem("mc_we58_touch") || ""));
  } catch (e) {}
  const o = function (e, t, n, o) {
      return (
        '<label class="we58h-chk"><input type="checkbox" id="' +
        e +
        '"' +
        (n ? " checked" : "") +
        "><span><strong>" +
        t +
        "</strong>" +
        (o ? "<small>" + o + "</small>" : "") +
        "</span></label>"
      );
    },
    a = ("object" == typeof WE58F && WE58F.rib) || "full";
  _we58Modal(
    "we58OptBackdrop",
    "Write Options",
    function () {
      return (
        '<div class="we58h-opts"><nav class="we58h-onav" role="tablist" aria-label="Options">' +
        ["General", "Display", "Proofing", "Save"]
          .map(function (e, t) {
            return (
              '<button type="button" role="tab" class="we58h-otab" aria-selected="' +
              (0 === t) +
              '" data-o="' +
              t +
              '" onclick="_we58hOptTab(' +
              _jn(t) +
              ')">' +
              e +
              "</button>"
            );
          })
          .join("") +
        '</nav><div class="we58h-opane"><section data-o="0"><h3 class="we58h-h3">General</h3>' +
        o("we58oMini", "Show the Mini Toolbar when words are chosen", "1" === t, "Small toolbar by the words you choose") +
        o("we58oTouch", "Touch mode", "1" === n, "More room between the commands, for fingers.") +
        '<label class="we58h-lab" for="we58oRib">The ribbon</label><select id="we58oRib"><option value="full"' +
        ("full" === a ? " selected" : "") +
        '>Always show the ribbon</option><option value="tabs"' +
        ("tabs" === a ? " selected" : "") +
        '>Show tabs only</option></select></section><section data-o="1" hidden><h3 class="we58h-h3">Display</h3>' +
        o("we58oMarks", "Show formatting marks", e.classList.contains("we-marks"), "¶ at the end of paragraphs, · between words.") +
        o("we58oRuler", "Show the ruler", !!we.ruler, "In Print Layout, on a wide enough window.") +
        '</section><section data-o="2" hidden><h3 class="we58h-h3">Proofing</h3>' +
        o(
          "we58oSpell",
          "Underline spelling mistakes as you type",
          "true" === _weDoc().getAttribute("spellcheck"),
          "Your " + _we58hEsc(_deviceWord()) + "'s own dictionary finds them; nothing is sent anywhere.",
        ) +
        '</section><section data-o="3" hidden><h3 class="we58h-h3">Save</h3><p class="we58h-note">Every change is kept on this device as you type' +
        "</p></section></div></div>"
      );
    },
    function () {
      const t = function (e) {
        const t = document.getElementById(e);
        return t && t.checked;
      };
      try {
        localStorage.setItem("mc_we58_mini", t("we58oMini") ? "1" : "0");
      } catch (e) {}
      t("we58oTouch") !== ("1" === n) && "function" == typeof we58Touch && we58Touch();
      const o = document.getElementById("we58oRib").value;
      (o !== a && "function" == typeof we58Rib && we58Rib(o),
        t("we58oMarks") !== e.classList.contains("we-marks") && weMarks(),
        t("we58oRuler") !== !!we.ruler && weRulerToggle(),
        t("we58oSpell") !== ("true" === _weDoc().getAttribute("spellcheck")) && weSpell());
    },
    "OK",
  );
}
function _we58hOptTab(e) {
  (document.querySelectorAll("#we58OptBackdrop .we58h-otab").forEach(function (t) {
    t.setAttribute("aria-selected", String(Number(t.dataset.o) === e));
  }),
    document.querySelectorAll("#we58OptBackdrop .we58h-opane > section").forEach(function (t) {
      t.hidden = Number(t.dataset.o) !== e;
    }));
}
function _we58AltOf(e) {
  return e ? (null != e.dataset.alt58 ? e.dataset.alt58 : null != e.dataset.alt0 ? e.dataset.alt0 : "") : "";
}
function we58AltText(e) {
  if (!we) return;
  if (!e) {
    const t = window.getSelection();
    e =
      (e = t.rangeCount ? (t.anchorNode && 1 === t.anchorNode.nodeType ? t.anchorNode : t.anchorNode && t.anchorNode.parentElement) : null) &&
      e.closest &&
      e.closest(".we-img, .we-pic");
  }
  if (!e) return void showToast("Choose a picture first: click it, then Alt Text.");
  const t = _we58AltOf(e),
    n = "1" === e.dataset.dec58;
  _we58Modal(
    "we58AltBackdrop",
    "Alt Text",
    function () {
      return (
        '<p class="we58h-note">Describe the picture in a sentence or two</p><label class="we58h-lab" for="we58AltIn">Description</label><textarea id="we58AltIn" class="we58h-input" rows="4" maxlength="1000">' +
        _weEsc(t) +
        '</textarea><label class="we58h-chk"><input type="checkbox" id="we58AltDec"' +
        (n ? " checked" : "") +
        "><span><strong>Mark as decorative</strong><small>Decorative: screen readers skip it</small></span></label>"
      );
    },
    function () {
      const t = document.getElementById("we58AltDec").checked,
        n = t
          ? ""
          : String(document.getElementById("we58AltIn").value || "")
              .replace(/\s+/g, " ")
              .trim();
      (_weSnap("alt"), (e.dataset.alt58 = n), t ? (e.dataset.dec58 = "1") : delete e.dataset.dec58);
      const o = e.querySelector("img");
      (o && o.setAttribute("alt", n || (t ? "" : "Picture")), _weChanged(), showToast(t ? "Marked as decorative." : n ? "Alt text added." : "No alt text."));
    },
    "OK",
  );
  const o = document.getElementById("we58AltDec"),
    a = document.getElementById("we58AltIn"),
    i = function () {
      a.disabled = o.checked;
    };
  (o.addEventListener("change", i), i());
}
function wePrint() {
  we58File("print");
}
WE58_KEYS.push(
  [
    "O",
    "Open",
    function (e) {
      return !e.shiftKey && !e.altKey && "o" === e.key.toLowerCase();
    },
    function () {
      we58File("open");
    },
  ],
  [
    "N",
    "New blank document",
    function (e) {
      return !e.shiftKey && !e.altKey && "n" === e.key.toLowerCase();
    },
    function () {
      _we58NewFrom("");
    },
  ],
);
WE58_FKEYS.push([
  "F12",
  "Save a Copy",
  function (e) {
    return !e.shiftKey && !e.altKey && "F12" === e.key;
  },
  function () {
    we58File("copy");
  },
]);
_weAtomHtml = (function (e) {
  return function (t) {
    let n = e.apply(this, arguments);
    if (t && "img" === t.k && "string" == typeof n) {
      const e = String(t.alt || "");
      n = n
        .replace('alt="A picture in the document"', 'alt="' + _weEsc(e || "Picture") + '"')
        .replace('<span class="we-atom we-img"', '<span class="we-atom we-img" data-alt0="' + _weEsc(e) + '"');
    }
    return n;
  };
})(_weAtomHtml);

function _we58iParaNow() {
  const e = "function" == typeof _we58Here ? _we58Here() : null;
  if (!e) return null;
  const t = e.p,
    n = t.dataset,
    o = e.st || {},
    a = n.sp0 && "function" == typeof _we58Sp0 ? _we58Sp0(t) : null,
    i = n.ind0 ? n.ind0.split(",").map(Number) : null;
  return {
    ind: null != n.ind && "" !== n.ind ? Number(n.ind) : i ? i[0] : o.left || 0,
    ri: null != n.ri && "" !== n.ri ? Number(n.ri) : n.ri0 ? Number(n.ri0) : o.right || 0,
    sb: null != n.sb ? Number(n.sb) : a ? a[0] : o.before || 0,
    sa: null != n.sa ? Number(n.sa) : a ? a[1] : o.after || 0,
    list: !!n.list,
  };
}

function _we58iParaSet(e, t) {
  const n = _we58Unit(),
    o = Number(String(t || "").replace(",", "."));
  if (!isFinite(o) || o < 0) return;
  const a = "ind" === e || "ri" === e ? Math.min(25, o) * n.pt : Math.min(1584, o);
  _weBack();
  const i = _weSelParas().filter(function (t) {
    return !(t.classList.contains("we-lockp") || (("ind" === e || "ri" === e) && t.dataset.list));
  });
  i.length &&
    (_weSnap("format"),
    i.forEach(function (t) {
      ((t.dataset[e] = String(Math.round(100 * a) / 100)), _we58Look(t));
    }),
    _weChanged(),
    _weToolState(),
    _wePagSoon());
}

function _we58iToggleCase() {
  if (!we) return;
  _weBack();
  const e = window.getSelection();
  if (!e.rangeCount || e.isCollapsed) return void showToast("Choose some words first.");
  const t = e.getRangeAt(0),
    n = t.startContainer,
    o = t.startOffset,
    a = t.endContainer,
    i = t.endOffset,
    s = 3 === t.commonAncestorContainer.nodeType ? t.commonAncestorContainer.parentNode : t.commonAncestorContainer,
    r = document.createTreeWalker(s, NodeFilter.SHOW_TEXT),
    l = [];
  let c;
  for (; (c = r.nextNode());) {
    const e = c.parentElement;
    t.intersectsNode(c) && _weDoc().contains(c) && e && e.isContentEditable && !e.closest(".we-atom, .we-toc, .we-lockp") && l.push(c);
  }
  if (!l.length) return void showToast("These words can't be changed here.");
  (_weSnap("format"),
    l.forEach(function (e) {
      const t = e === n ? o : 0,
        s = e === a ? i : e.nodeValue.length;
      s > t &&
        (e.nodeValue =
          e.nodeValue.slice(0, t) +
          (function (e) {
            return e.replace(/[a-zA-Z\u00C0-\u024F]/g, function (e) {
              const t = e.toUpperCase();
              return e === t ? e.toLowerCase() : t;
            });
          })(e.nodeValue.slice(t, s)) +
          e.nodeValue.slice(s));
    }));
  const u = document.createRange();
  try {
    (u.setStart(n, o), u.setEnd(a, i), e.removeAllRanges(), e.addRange(u), _weKeep());
  } catch (e) {}
  _weChanged();
}
function _we58iSelectAll() {
  const e = _weDoc();
  if (!e) return;
  e.focus();
  const t = document.createRange();
  t.selectNodeContents(e);
  const n = window.getSelection();
  (n.removeAllRanges(), n.addRange(t), _weKeep());
}
function _we58iBlankPage() {
  we && (_weBack(), wePageBreak(), wePageBreak(), showToast("A blank page is in; your writing carries on after it."));
}

const WE58K = { tab: "headings", q: "", fold: {}, hits: [], raf: 0, at: -1 };
function we58NavTab(e) {
  ((WE58K.tab = e),
    document.querySelectorAll("#weNav .we58n-tab").forEach(function (t) {
      const n = t.dataset.k === e;
      (t.setAttribute("aria-selected", String(n)), (t.tabIndex = n ? 0 : -1));
    }));
  const t = document.getElementById("weNavList");
  (t && t.setAttribute("aria-labelledby", "we58nTab-" + e), "pages" === e ? _we58nPages() : "results" === e ? _we58nResults() : _we58nHeadings());
}
function _we58nHeads() {
  return Array.prototype.filter
    .call(_weDoc().querySelectorAll(":scope > .we-p"), function (e) {
      return null != _weOutline(e) && e.textContent.replace(/[​\s]/g, "");
    })
    .map(function (e) {
      return { el: e, lv: Math.min(8, _weOutline(e)), text: e.textContent.replace(/​/g, "").trim().slice(0, 120) };
    });
}
function _we58nHeadings() {
  const e = document.getElementById("weNavList");
  if (!e || !we) return;
  const t = _we58nHeads();
  if (
    ((we.navHs = t.map(function (e) {
      return e.el;
    })),
    !t.length)
  )
    return void (e.innerHTML = '<p class="we-navnone">Headings show here</p>');
  const n = _we58nCurrent(t);
  let o = 99,
    a = '<div class="we58n-tree" role="tree" aria-label="Headings">';
  (t.forEach(function (e, i) {
    if (e.lv > o) return;
    o = 99;
    const s = i + 1 < t.length && t[i + 1].lv > e.lv,
      r = e.lv + "|" + e.text,
      l = !!WE58K.fold[r];
    (s && l && (o = e.lv),
      (a +=
        '<div class="we58n-item' +
        (i === n ? " on" : "") +
        '" data-i="' +
        i +
        '" role="treeitem" aria-level="' +
        (e.lv + 1) +
        '"' +
        (s ? ' aria-expanded="' + !l + '"' : "") +
        (i === n ? ' aria-current="location"' : "") +
        ' style="--lv:' +
        e.lv +
        '">' +
        (s
          ? '<button type="button" class="we58n-fold" aria-label="' +
            (l ? "Unfold " : "Fold ") +
            _weEsc(e.text) +
            '" onclick="_we58nFold(' +
            _jn(i) +
            ')">' +
            _we58Svg(l ? '<path d="m9 6 6 6-6 6"/>' : '<path d="m6 9 6 6 6-6"/>') +
            "</button>"
          : '<span class="we58n-sp"></span>') +
        '<button type="button" class="we58n-go" onclick="_we58nGo(' +
        _jn(i) +
        ')">' +
        _weEsc(e.text) +
        "</button></div>"));
  }),
    (e.innerHTML = a + "</div>"));
}
function _we58nFold(e) {
  const t = _we58nHeads()[e];
  if (!t) return;
  const n = t.lv + "|" + t.text;
  ((WE58K.fold[n] = !WE58K.fold[n]), _we58nHeadings());
  const o = document.querySelectorAll("#weNavList .we58n-fold");
  Array.prototype.some.call(o, function (t) {
    return t.getAttribute("onclick") === "_we58nFold(" + e + ")" && (t.focus(), !0);
  });
}
function _we58nGo(e) {
  const t = we && we.navHs,
    n = t && t[e];
  if (!n) return;
  const o = document.getElementById("weScroll");
  ((o.scrollTop += (n.getBoundingClientRect().top - o.getBoundingClientRect().top - 24) / _vz()),
    _weCaretAt(n, !0),
    "function" != typeof _weWide || _weWide() ? setTimeout(_we58nMark, 30) : weNavClose());
}
function _we58nCurrent(e) {
  const t = document.getElementById("weScroll").getBoundingClientRect().top + 40;
  let n = -1;
  return (
    e.forEach(function (e, o) {
      e.el.getBoundingClientRect().top <= t && (n = o);
    }),
    n
  );
}
function _we58nMark() {
  const e = document.getElementById("weNav");
  if ("headings" !== WE58K.tab || !e || e.hidden) return;
  const t = _we58nCurrent(_we58nHeads());
  document.querySelectorAll("#weNavList .we58n-item").forEach(function (e) {
    const n = Number(e.dataset.i) === t;
    (e.classList.toggle("on", n), n ? e.setAttribute("aria-current", "location") : e.removeAttribute("aria-current"));
  });
}
function _we58nPages() {
  const e = document.getElementById("weNavList");
  if (!e || !we) return;
  if ("print" !== (we.view || "print"))
    return void (e.innerHTML =
      '<p class="we-navnone">The pages show in Print Layout.</p><button type="button" class="we58n-btn" onclick="weView(\'print\'); we58NavTab(\'pages\')">Show Print Layout</button>');
  e.innerHTML = '<div class="we58n-pages" id="we58nPages" role="list" aria-label="Pages"></div>';
  const t = document.getElementById("we58nPages").attachShadow({ mode: "open" }),
    n = _we58PagesInfo(),
    o = _we58PvWrap(),
    a = document.createElement("div");
  a.className = "we58n-plist";
  const i = Math.min(150, Math.max(90, e.clientWidth - 70)) / n.W,
    s = _we58PageNow();
  for (let e = 0; e < n.P; e++) {
    const t = document.createElement("div");
    ((t.className = "we58n-pg" + (e + 1 === s ? " on" : "")), t.setAttribute("role", "listitem"));
    const o = document.createElement("div");
    ((o.className = "we58n-pt"),
      o.setAttribute("role", "button"),
      (o.tabIndex = 0),
      (o.dataset.pg = String(e + 1)),
      o.setAttribute("aria-label", "Page " + (e + 1) + " of " + n.P),
      (o.style.width = Math.round(n.W * i) + "px"),
      (o.style.height = Math.round(n.H * i) + "px"));
    const r = document.createElement("div");
    ((r.className = "we58-pvscale"),
      (r.style.width = n.W + "px"),
      (r.style.height = n.H + "px"),
      (r.style.transform = "scale(" + i.toFixed(5) + ")"),
      r.appendChild(_we58PageEl(n, e)),
      o.appendChild(r));
    const l = document.createElement("span");
    ((l.className = "we58n-pn"), (l.textContent = String(e + 1)), t.appendChild(o), t.appendChild(l), a.appendChild(t));
  }
  o.appendChild(a);
  const r = new CSSStyleSheet();
  (r.replaceSync(
    ".we58n-plist{display:grid;justify-content:center;gap:14px;padding:10px 4px 24px}.we58n-pg{display:grid;justify-items:center;gap:4px}.we58n-pt{position:relative;overflow:hidden;background:#FFFFFF;box-shadow:0 0 0 1px rgba(0,0,0,.1),0 1px 3px rgba(0,0,0,.12);cursor:pointer;content-visibility:auto;outline:none}.we58n-pt:hover{box-shadow:0 0 0 2px #8AB4F0}.we58n-pt:focus-visible{box-shadow:0 0 0 3px #174A99}.we58n-pg.on .we58n-pt{box-shadow:0 0 0 3px #1A53AC}.we58n-pn{color:#424242;font:400 12.5px var(--sans)}.we58n-pg.on .we58n-pn{color:#174A99;font-weight:700}",
  ),
    (t.adoptedStyleSheets = _we58PvSheets().concat([r])),
    t.replaceChildren(o));
  const l = function (e) {
    const n = Number(e.dataset.pg) || 1,
      o = document.querySelector('#weSheets .we-sheet[data-pg="' + n + '"]'),
      a = document.getElementById("weScroll");
    (o && (a.scrollTop += (o.getBoundingClientRect().top - a.getBoundingClientRect().top - 12) / _vz()),
      t.querySelectorAll(".we58n-pg").forEach(function (t) {
        t.classList.toggle("on", t.contains(e));
      }));
  };
  (t.addEventListener("click", function (e) {
    const t = e.target.closest(".we58n-pt");
    t && l(t);
  }),
    t.addEventListener("keydown", function (e) {
      const n = e.target.closest(".we58n-pt");
      if (n && (("Enter" !== e.key && " " !== e.key) || (e.preventDefault(), l(n)), "ArrowDown" === e.key || "ArrowUp" === e.key)) {
        e.preventDefault();
        const o = t.querySelector('.we58n-pt[data-pg="' + (Number(n.dataset.pg) + ("ArrowDown" === e.key ? 1 : -1)) + '"]');
        o && o.focus();
      }
    }));
  const c = t.querySelector(".we58n-pg.on");
  c &&
    setTimeout(function () {
      c.scrollIntoView({ block: "nearest" });
    }, 0);
}
function _we58nResults() {
  const e = document.getElementById("weNavList");
  if (!e || !we) return;
  const t = String(WE58K.q || "").trim();
  if (((WE58K.hits = []), (WE58K.at = -1), !t)) return void (e.innerHTML = '<p class="we-navnone">Matches show here</p>');
  const n = t.toLowerCase(),
    o = [];
  (Array.prototype.forEach.call(_weDoc().children, function (e) {
    if (o.length >= 500) return;
    const a = [],
      i = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    let s,
      r = "",
      l = null;
    for (; (s = i.nextNode());) {
      if (s.parentElement && s.parentElement.closest(".we-gap")) continue;
      const e = s.parentElement && s.parentElement.closest(".we-tl, .we-cell, .we-tpg, td, li");
      (r && e !== l && !/\s$/.test(r) && (r += " "), (l = e), a.push({ n: s, at: r.length }), (r += s.nodeValue));
    }
    const c = r.toLowerCase();
    let u = c.indexOf(n);
    for (; -1 !== u && o.length < 500;) (o.push({ block: e, text: r, i: u, len: t.length, nodes: a }), (u = c.indexOf(n, u + Math.max(1, n.length))));
  }),
    (WE58K.hits = o),
    o.length
      ? (e.innerHTML =
          '<p class="we58n-count" role="status">' +
          (o.length >= 500 ? "500 or more results" : o.length + (1 === o.length ? " result" : " results")) +
          '</p><div class="we58n-results" role="list">' +
          o
            .map(function (e, t) {
              const n = Math.max(0, e.i - 40),
                o = Math.min(e.text.length, e.i + e.len + 60),
                a = e.text.slice(n, e.i).replace(/​/g, ""),
                i = e.text.slice(e.i, e.i + e.len),
                s = e.text.slice(e.i + e.len, o).replace(/​/g, "");
              return (
                '<button type="button" role="listitem" class="we58n-res" data-k="' +
                t +
                '" onclick="_we58nHit(' +
                _jn(t) +
                ')">' +
                (n > 0 ? "…" : "") +
                _weEsc(a) +
                "<mark>" +
                _weEsc(i) +
                "</mark>" +
                _weEsc(s) +
                (o < e.text.length ? "…" : "") +
                "</button>"
              );
            })
            .join("") +
          "</div>")
      : (e.innerHTML = '<p class="we-navnone">No results for “' + _weEsc(t) + "”.</p>"));
}
function _we58nHit(e) {
  const t = WE58K.hits[e];
  if (!t || !t.block.isConnected) return void _we58nResults();
  const n = function (e) {
      for (let n = t.nodes.length - 1; n >= 0; n--)
        if (t.nodes[n].at <= e) return { n: t.nodes[n].n, o: Math.min(e - t.nodes[n].at, t.nodes[n].n.nodeValue.length) };
      return null;
    },
    o = n(t.i),
    a = n(t.i + t.len);
  if (!o || !a) return;
  const i = document.createRange();
  (i.setStart(o.n, o.o), i.setEnd(a.n, a.o));
  const s = window.getSelection();
  (s.removeAllRanges(), s.addRange(i), _weKeep());
  const r = document.getElementById("weScroll"),
    l = i.getBoundingClientRect(),
    c = r.getBoundingClientRect();
  ((l.top < c.top + 40 || l.bottom > c.bottom - 40) && (r.scrollTop += (l.top - c.top - c.height / 3) / _vz()),
    (WE58K.at = e),
    document.querySelectorAll("#weNavList .we58n-res").forEach(function (t) {
      t.classList.toggle("on", Number(t.dataset.k) === e);
    }));
}
function weNavOpen() {
  if (!we) return;
  const e = document.getElementById("weNav");
  if (!e) return;
  if (!e.dataset.we58k) {
    e.dataset.we58k = "1";
    const t = document.getElementById("weNavList"),
      n = document.createElement("div");
    ((n.className = "we58n-top"),
      (n.innerHTML =
        '<label class="we58n-search">' +
        _we58Svg('<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>') +
        '<input type="search" id="we58nQ" placeholder="Search document" aria-label="Search the document" autocomplete="off" spellcheck="false"></label><div class="we58n-tabs" role="tablist" aria-label="Navigation">' +
        ["headings", "pages", "results"]
          .map(function (e) {
            return (
              '<button type="button" role="tab" class="we58n-tab" id="we58nTab-' +
              e +
              '" data-k="' +
              e +
              '" aria-selected="false" tabindex="-1" onclick="we58NavTab(\'' +
              _js(e) +
              "')\">" +
              e.charAt(0).toUpperCase() +
              e.slice(1) +
              "</button>"
            );
          })
          .join("") +
        "</div>"),
      e.insertBefore(n, t));
    const o = document.getElementById("we58nQ");
    let a = 0;
    (o.addEventListener("input", function () {
      (clearTimeout(a),
        (a = setTimeout(function () {
          ((WE58K.q = o.value), we58NavTab(o.value.trim() ? "results" : "results" === WE58K.tab ? "headings" : WE58K.tab));
        }, 160)));
    }),
      o.addEventListener("keydown", function (e) {
        ("Enter" === e.key &&
          (e.preventDefault(), (WE58K.q = o.value), WE58K.hits.length ? _we58nHit((WE58K.at + 1) % WE58K.hits.length) : we58NavTab("results")),
          "Escape" === e.key && o.value && (e.preventDefault(), e.stopPropagation(), (o.value = ""), (WE58K.q = ""), we58NavTab("headings")));
      }),
      e.querySelector(".we58n-tabs").addEventListener("keydown", function (e) {
        if ("ArrowRight" !== e.key && "ArrowLeft" !== e.key) return;
        e.preventDefault();
        const t = ["headings", "pages", "results"],
          n = t.indexOf(WE58K.tab),
          o = t[(n + ("ArrowRight" === e.key ? 1 : 2)) % 3];
        (we58NavTab(o), document.getElementById("we58nTab-" + o).focus());
      }),
      t.setAttribute("role", "tabpanel"));
  }
  ((e.hidden = !1), document.getElementById("wordEd").classList.add("we-nav-open"));
  const t = document.querySelector('#wePanel-view .we-btn[onclick*="weNavOpen"]');
  (t && t.setAttribute("aria-pressed", "true"), we58NavTab(WE58K.tab), setTimeout(_weFit, 0));
}

document.addEventListener(
  "scroll",
  function (e) {
    if (!e.target || "weScroll" !== e.target.id || !we) return;
    const t = document.getElementById("weNav");
    t && !t.hidden && (clearTimeout(WE58K.t3), (WE58K.t3 = setTimeout(_we58nMark, 120)));
  },
  !0,
);

function _we60Phone() {
  const e = document.getElementById("wordEd");
  return !(!e || !e.classList.contains("we-phone"));
}
function _we60Readable() {
  const e = document.getElementById("wePaper"),
    t = document.getElementById("weScroll"),
    n = _weDoc();
  if (!(e && t && n && e.classList.contains("reflow"))) return;
  const o = ((we.data.styles || {})[we.data.default] || {}).sz || 11,
    a = Math.max(240, t.clientWidth),
    i = a >= 600,
    s = ((i ? 17 : 16) * (we.phoneK || 1)) / (o * WE_PX);
  (e.style.setProperty("--wk", s.toFixed(3)), (e.style.width = ""));
  const r = i ? Math.max(16, Math.round((a - 640) / 2)) : 16;
  ((n.style.paddingLeft = r + "px"), (n.style.paddingRight = r + "px"), (we.zoom = s));
  try {
    _we58ZShow();
  } catch (e) {}
}

function _we60Block(e) {
  _we60Phone() &&
    ("wheel" !== e.type || e.ctrlKey) &&
    ((0 === e.type.indexOf("touch") && (!e.touches || e.touches.length < 2)) ||
      (e.stopPropagation(), "touchstart" !== e.type && e.cancelable && e.preventDefault()));
}

function _pf62Widen(e, t) {
  let n = t.at,
    o = t.at + t.from.length,
    a = 0;
  const i = function () {
    return e.indexOf(e.slice(n, o)) === n;
  };
  for (; !i() && a < 10;) {
    const t = /^[ \t]*[^\s]+/.exec(e.slice(o));
    if (t) o += t[0].length;
    else {
      const t = /[^\s]+[ \t]*$/.exec(e.slice(0, n));
      if (!t) break;
      n -= t[0].length;
    }
    a++;
  }
  return i() ? { from: e.slice(n, o), to: e.slice(n, t.at) + t.to + e.slice(t.at + t.from.length, o), kind: t.kind, title: t.title, why: t.why } : null;
}
function weProofAccept(e) {
  weProofFix(e);
}
function weProofDismiss(e) {
  weProofSkip(e);
}
function weProofAll() {
  weProofFixAll();
}
!(function () {
  const e = WE58H_NAV.findIndex(function (e) {
    return Array.isArray(e) && "copy" === e[0];
  });
  (-1 !== e && (WE58H_NAV[e] = ["copy", "Download"]), (WE58H_IC.copy = WE62.dl));
})();
function _we58hCopy() {
  const e = function (e, t, n, o) {
      return (
        '<button type="button" class="we58h-big" onclick="' +
        o +
        '"><span class="we58h-bigic" aria-hidden="true">' +
        e +
        '</span><span class="we58h-bigt"><strong>' +
        t +
        "</strong><small>" +
        n +
        "</small></span></button>"
      );
    },
    t = '<svg viewBox="0 0 24 24" class="wi" aria-hidden="true">' + WE58I.pdffile + "</svg>",
    n = '<svg viewBox="0 0 24 24" class="wi" aria-hidden="true">' + WE58I.txtfile + "</svg>";
  return (
    '<h1 class="we58h-h1">Download</h1><p class="we58h-lead">The Word file, to send or print ' +
    _we58hEsc(_we62Where()) +
    '</p><div class="we62-name"><label class="we58h-lab" for="we58hName">File name</label><input type="text" id="we58hName" class="we58h-input" maxlength="80" value="' +
    _we58hEsc(we.name || "Document") +
    '"></div><div class="we58h-bigs we62-opts">' +
    e(_we58Mark(), "Download a Copy", "Opens in Word, Google Docs and Write", "_we58hSaveCopy('docx')") +
    e(t, "Download as PDF", "Looks the same everywhere. For printing.", "_we58hSaveCopy('pdf')") +
    e(n, "Download as plain text", "Only the words (.txt)", "_we58hSaveCopy('txt')") +
    '</div><p class="we58h-note">Saved as you type</p>'
  );
}
_we58hInfo = (function (e) {
  return function () {
    return e
      .apply(this, arguments)
      .replace('<svg viewBox="0 0 24 24" class="wi" aria-hidden="true">' + WE58I.save + "</svg>", _we62Svg(WE62.dl).replace("<svg ", '<svg class="wi" '))
      .replace("<strong>Save a Copy</strong><small>The Word file, to send or print", "<strong>Download a Copy</strong><small>The Word file, to send or print");
  };
})(_we58hInfo);
_weSavedSheet = (function (e) {
  return function (t, n) {
    const o = e.apply(this, arguments);
    try {
      const e = "function" == typeof _dl62Share && _dl62Share(),
        t = document.getElementById("weSavedBackdrop"),
        n = document.getElementById("weSavedTitle"),
        o = t && t.querySelector(".pe-saved-file small"),
        a = document.getElementById("weSavedAgain");
      (n && (n.textContent = e ? "Your Word file is ready" : "Downloaded"),
        o &&
          (o.textContent =
            (e
              ? "Tap Save, then Save to Files, to keep it on your " + _deviceWord() + ". It is kept in Your activity too."
              : "It is in your Downloads, and kept in Your activity.") + (we && we.file && !we.isNew ? " Your first file is unchanged." : "")),
        a &&
          ((a.textContent = e ? "Save" : "Download again"),
          a.classList.toggle("btn-primary", e),
          a.classList.toggle("btn-secondary", !e),
          a.setAttribute("data-dl62-here", "1"),
          e && a.parentNode && a.parentNode.firstElementChild !== a && a.parentNode.insertBefore(a, a.parentNode.firstElementChild)));
    } catch (e) {}
    return o;
  };
})(_weSavedSheet);
(function () {
  const e = function () {
      try {
        return "function" == typeof _fp62Free && _fp62Free();
      } catch (e) {
        return !1;
      }
    },
    t = function () {
      _schAsk(
        "The rest of this research work",
        "On Free, Ramz gives the plan and the statements for one part of a research work. More statements, and the other parts, come with Scholar.",
        "The rest is written with Scholar",
      );
    };
  var n;
  ("function" == typeof weGuideMore &&
    ((n = weGuideMore),
    (weGuideMore = function () {
      if (!e() || !_wg().items.length) return n.apply(this, arguments);
      t();
    })),
    "function" == typeof weGuidePickSub &&
      (weGuidePickSub = (function (n) {
        return function (o) {
          const a = _wg(),
            i = a.subs[o];
          if (!(e() && i && a.freeSub && a.freeSub !== i.title)) return (e() && i && (a.freeSub = i.title), n.apply(this, arguments));
          t();
        };
      })(weGuidePickSub)),
    "function" == typeof _wgPaintList &&
      (_wgPaintList = (function (t) {
        return function () {
          const n = t.apply(this, arguments);
          try {
            const t = document.getElementById("wgListSub");
            e() &&
              t &&
              -1 === t.textContent.indexOf("On Free") &&
              (t.textContent += " On Free, Ramz gives the statements for one part. Scholar gives more, and the other parts.");
          } catch (e) {}
          return n;
        };
      })(_wgPaintList)));
})();
async function weProofread() {
  if (!we) return;
  const e = _wpText();
  if (e.split(/\s+/).length < 4) return void showToast("Write a few sentences first, then Ramz can proofread them.");
  (weAiOpen(), _weAiShow("busy"));
  const t = document.getElementById("weAiBusyText");
  t && (t.textContent = "Reading every sentence…");
  let n = null,
    o = null;
  try {
    const t = await authFetch(
      "/api/word/ai",
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "proofread", text: e }) },
      12e4,
    );
    ((n = await t.json().catch(function () {
      return {};
    })),
      t.ok || (o = n.error || "That didn’t work. Please try again."));
  } catch (e) {
    o = "No connection. Try again when you’re online.";
  }
  if (o) return (_weAiShow("start"), void showToast(o, 6e3));
  try {
    _refreshMe();
  } catch (e) {}
  const a = (n.issues || []).map(function (e) {
    return Object.assign({}, e);
  });
  try {
    _pf62Local(e).forEach(function (t) {
      const n = _pf62Widen(e, t);
      if (!n) return;
      const o = e.indexOf(n.from),
        i = o + n.from.length;
      a.some(function (t) {
        const n = e.indexOf(t.from);
        return n >= 0 && o < n + t.from.length && n < i;
      }) || a.push(n);
    });
  } catch (e) {}
  ((WPR.issues = a), (WPR.done = {}), (WPR.summary = n.summary || ""), (WPR.tone = n.tone || []), _wpPaint());
}
function _wpPaint() {
  ["weAiStart", "weAiBusy", "weAiResult"].forEach(function (e) {
    const t = document.getElementById(e);
    t && (t.hidden = !0);
  });
  const e = document.getElementById("weProof");
  if (!e) return;
  e.hidden = !1;
  const t = _weDoc().innerText.replace(/ /g, " ");
  WPR.issues.forEach(function (e, n) {
    WPR.done[n] || -1 !== t.indexOf(e.from) || (WPR.done[n] = "gone");
  });
  const n = WPR.issues
      .map(function (e, t) {
        return { x: e, i: t };
      })
      .filter(function (e) {
        return !WPR.done[e.i];
      }),
    o = n.length;
  ((document.getElementById("weProofH").textContent = WPR.issues.length
    ? o
      ? o + (1 === o ? " thing to fix" : " things to fix")
      : "All fixed"
    : "Nothing to fix"),
    (document.getElementById("weProofSum").textContent =
      WPR.summary || (WPR.issues.length ? "Accept the ones you agree with." : "Ramz found no spelling or grammar mistakes.")),
    (document.getElementById("weProofList").innerHTML =
      _pf62Chips(
        n.map(function (e) {
          return e.x;
        }),
        "weProof",
      ) +
      '<div class="pf62-list">' +
      n
        .map(function (e) {
          return _pf62Card(t, e.x, e.i, "weProof");
        })
        .join("") +
      "</div>" +
      _pf62Tone(WPR.tone, null)));
  const a = document.getElementById("weProofAll");
  a && (a.hidden = !0);
}

_we58hInfo = (function (e) {
  return function () {
    return e
      .apply(this, arguments)
      .replace(
        /(<svg class="wi"[^>]*>)<path d="M12 4v11M7\.5 10\.5 12 15l4\.5-4\.5"\/><path d="M5 19\.5h14"\/>/,
        '$1<path class="k" d="M12 4v11M7.5 10.5 12 15l4.5-4.5"/><path class="k" d="M5 19.5h14"/>',
      );
  };
})(_we58hInfo);
const WE71_MARK = /\[\[([cn]):(\d{1,3}(?:,\d{1,3})*)\]\]/g;
function _we71CiteOn() {
  try {
    return "0" !== localStorage.getItem("mc_we71_cite");
  } catch (e) {
    return !0;
  }
}
function _we71CiteSet(e) {
  try {
    localStorage.setItem("mc_we71_cite", e ? "1" : "0");
  } catch (e) {}
}
function _we71Switch() {
  const e = document.getElementById("weAiAsk");
  if (!e || document.getElementById("we71Cite")) return;
  const t = document.createElement("label");
  ((t.className = "we71-cite"),
    (t.htmlFor = "we71Cite"),
    (t.innerHTML =
      '<span class="we71-t"><b>Cite real sources</b><small>Papers, citations and the reference list</small></span><span class="switch"><input type="checkbox" id="we71Cite"' +
      (_we71CiteOn() ? " checked" : "") +
      '><span class="switch-track"></span></span>'),
    e.insertAdjacentElement("afterend", t),
    t.querySelector("input").addEventListener("change", function (e) {
      _we71CiteSet(e.target.checked);
    }));
}
weAiOpen = (function (e) {
  return function () {
    const t = e.apply(this, arguments);
    try {
      _we71Switch();
    } catch (e) {}
    return t;
  };
})(weAiOpen);
let _we71BusyT = 0;
function _we71Busy() {
  clearInterval(_we71BusyT);
  const e = Date.now(),
    t = document.getElementById("weAiBusyText"),
    n = function () {
      if (!(we && we.ai && we.ai.busy && t)) return void clearInterval(_we71BusyT);
      const n = (Date.now() - e) / 1e3;
      t.textContent =
        n < 7 ? "Ramz is finding papers on this…" : n < 32 ? "Ramz is writing from the papers…" : "Ramz is checking every sentence against its paper…";
    };
  (n(), (_we71BusyT = setInterval(n, 1e3)));
}
function _we71Clean(e) {
  const t = function (e, t) {
      return "string" == typeof e || "number" == typeof e ? String(e).slice(0, t || 400) : "";
    },
    n = function (e) {
      return (Array.isArray(e) ? e : [])
        .slice(0, 60)
        .map(function (e) {
          if (!e || "object" != typeof e) return null;
          if (null != e.o) return t(e.o, 200) ? { o: t(e.o, 200) } : null;
          const n = t(e.f, 120),
            o = t(e.g, 120);
          return n || o ? { f: n, g: o } : null;
        })
        .filter(Boolean);
    };
  return (Array.isArray(e) ? e : []).slice(0, 40).map(function (e) {
    if (!e || "object" != typeof e) return null;
    const o = { type: WE58_SFIELDS[e.type] ? e.type : "article", au: n(e.au) };
    ["year", "title", "cont", "vol", "iss", "pages", "pub", "place", "inst"].forEach(function (n) {
      const a = t(e[n]);
      a && (o[n] = a);
    });
    const a = t(e.doi, 200),
      i = t(e.url, 600);
    return (
      a && /^10\.\d{4,9}\/\S+$/.test(_we58DoiOf(a)) && (o.doi = _we58DoiOf(a)),
      i && /^https?:\/\/\S+\.\S+/i.test(i) && (o.url = i),
      "chapter" === o.type && (o.ed = n(e.ed)),
      o.title ? o : null
    );
  });
}
function _we71Got(e) {
  if (!we || !we.ai) return;
  we.ai.cite71 = null;
  const t = _we71Clean(e && e.sources),
    n = String((e && e.note) || "").slice(0, 900);
  (t.length || n) &&
    ((we.ai.text = String(we.ai.text || "").replace(WE71_MARK, function (e, n, o) {
      const a = o
        .split(",")
        .map(Number)
        .filter(function (e) {
          return e >= 1 && e <= t.length && t[e - 1];
        });
      return a.length ? "[[" + n + ":" + a.join(",") + "]]" : "";
    })),
    (we.ai.cite71 = { list: t, note: n, ids: null }));
}
function _we71Have(e) {
  const t = _we58S(),
    n = function (e) {
      return _we58Clean(e)
        .toLowerCase()
        .normalize("NFKD")
        .replace(/[^a-z0-9]+/g, " ")
        .trim();
    };
  return (
    t.list.find(function (t) {
      return e.doi && _we58DoiOf(t.doi || "").toLowerCase() === e.doi.toLowerCase();
    }) ||
    t.list.find(function (t) {
      return n(t.title) && n(t.title) === n(e.title) && _we58Clean(t.year) === _we58Clean(e.year);
    }) ||
    null
  );
}
function _we71Fmt() {
  const e = we && we.ai && we.ai.cite71;
  if (!e) return null;
  if (e.fmt) return e.fmt;
  const t = _we58Now(),
    n = {},
    o = t.cited.slice(),
    a = t.order.slice(),
    i = [];
  e.list.forEach(function (e, t) {
    if (!e) return;
    const s = _we71Have(e);
    if (s) ((n[t + 1] = s.id), -1 === a.indexOf(s.id) && (a.push(s.id), o.push(s)), i.push(s));
    else {
      const s = Object.assign({}, e, { id: "_r71_" + (t + 1) });
      ((n[t + 1] = s.id), a.push(s.id), o.push(s), i.push(s));
    }
  });
  const s = _we58Ctx(t.S.style, o, a);
  return (
    (e.fmt = {
      cite: function (e, t) {
        return _we58CiteText(
          t
            .map(function (e) {
              return n[e];
            })
            .filter(Boolean),
          "",
          "n" === e,
          s,
          o,
        );
      },
      refs: function () {
        const e = WE58_CST[t.S.style],
          n = i.filter(function (e, t) {
            return i.indexOf(e) === t;
          });
        return (
          e.num
            ? n.sort(function (e, t) {
                return (s.nums[e.id] || 0) - (s.nums[t.id] || 0);
              })
            : n.sort(function (e, n) {
                const o = _we58SortKey(e, t.S.style),
                  a = _we58SortKey(n, t.S.style);
                return o < a ? -1 : o > a ? 1 : 0;
              }),
          {
            head: e.head,
            items: n.map(function (n) {
              return (e.num ? ("ieee" === t.S.style ? "[" + s.nums[n.id] + "]" : s.nums[n.id] + ".") + " " : "") + _we58Ref(n, s);
            }),
          }
        );
      },
    }),
    e.fmt
  );
}
function _we71Html(e) {
  const t = _we71Fmt();
  if (!t) return _weEsc(e);
  let n,
    o = "",
    a = 0;
  for (WE71_MARK.lastIndex = 0; (n = WE71_MARK.exec(e));)
    ((o += _weEsc(e.slice(a, n.index)) + '<span class="we71-c">' + _we58Ital(t.cite(n[1], n[2].split(",").map(Number))) + "</span>"),
      (a = n.index + n[0].length));
  return o + _weEsc(e.slice(a));
}
function _we71After() {
  const e = we && we.ai && we.ai.cite71;
  if (!e) return "";
  let t = "";
  const n = _we71Fmt();
  if (n && e.list.some(Boolean)) {
    const e = n.refs();
    t +=
      '<h4 class="we-ao we-ao-h2 we71-rh">' +
      _weEsc(e.head) +
      "</h4>" +
      e.items
        .map(function (e) {
          return '<p class="we-ao we71-ref">' + _we58Ital(e) + "</p>";
        })
        .join("");
  }
  return (e.note && (t += '<p class="we71-note">' + _weEsc(e.note) + "</p>"), t);
}
function _we71Plain() {
  const e = String((we && we.ai && we.ai.text) || ""),
    t = _we71Fmt();
  if (!t) return e;
  let n = e.replace(WE71_MARK, function (e, n, o) {
    return _we58Plain(t.cite(n, o.split(",").map(Number)));
  });
  const o = t.refs();
  return (o.items.length && (n += "\n\n" + o.head + "\n\n" + o.items.map(_we58Plain).join("\n")), n);
}
function _we71Ready() {
  const e = we && we.ai && we.ai.cite71;
  if (!e || e.ids) return;
  const t = _we58S();
  e.ids = e.list.map(function (e) {
    if (!e) return "";
    const n = _we71Have(e);
    if (n) return n.id;
    const o = Object.assign({}, e);
    return ((o.added = _we58Today()), (o.id = _we58Tag(o)), t.list.push(o), o.id);
  });
}
function _we71Para(e, t) {
  const n = we && we.ai && we.ai.cite71;
  if (((WE71_MARK.lastIndex = 0), !n || !n.ids || !WE71_MARK.test(t))) return !1;
  let o,
    a = "",
    i = 0;
  for (WE71_MARK.lastIndex = 0; (o = WE71_MARK.exec(t));) {
    const e = o[2]
      .split(",")
      .map(function (e) {
        return n.ids[Number(e) - 1];
      })
      .filter(Boolean);
    ((a += _weEsc(t.slice(i, o.index))),
      e.length &&
        (a +=
          '<span class="we-atom we58-cite" contenteditable="false" data-cite="' +
          _weEsc(e.join(",")) +
          '" data-pg="" data-narr="' +
          ("n" === o[1] ? "1" : "") +
          '" data-ct=""></span>'),
      (i = o.index + o[0].length));
  }
  return ((a += _weEsc(t.slice(i))), (e.innerHTML = a || "<br>"), !0);
}
function _we71LoneHead() {
  if (_we58BibFind()) return null;
  const e = Object.keys(WE58_CST)
      .map(function (e) {
        return WE58_CST[e].head.toLowerCase();
      })
      .concat(["bibliography", "works cited", "reference list", "references"]),
    t = _weDoc().querySelectorAll(":scope > .we-p");
  for (let n = t.length - 1; n >= 0; n--) {
    const o = _weTextOf(t[n])
      .trim()
      .toLowerCase()
      .replace(/[\s:.]+$/, "");
    if (o && -1 !== e.indexOf(o)) return t[n];
  }
  return null;
}
function _we71Anchor(e) {
  if (!(we && we.ai && we.ai.cite71) || !e) return e;
  const t = _we58BibFind(),
    n = t ? t.head || t.items[0] : _we71LoneHead();
  if (!n || !(n === e || n.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING)) return e;
  let o = n.previousElementSibling;
  return (
    o ||
      ((o = document.createElement("p")), (o.className = "we-p"), (o.dataset.style = we.data.default), (o.innerHTML = "<br>"), n.parentNode.insertBefore(o, n)),
    o
  );
}
function _we71Done() {
  const e = we && we.ai && we.ai.cite71;
  if (!e || !e.ids || !e.ids.some(Boolean)) return;
  (_we58CiteRefresh(), _we58BibStyle());
  const t = _we58BibFind();
  if (t) {
    const e = _we58BibHtml(!1),
      n = document.createElement("div");
    n.innerHTML = e.html;
    const o = t.items[0];
    (Array.prototype.slice.call(n.children).forEach(function (e) {
      o.parentNode.insertBefore(e, o);
    }),
      t.items.forEach(function (e) {
        e.remove();
      }),
      t.head && "1" === t.head.dataset.bibh && (t.head.textContent = WE58_CST[_we58S().style].head));
  } else if (_we71LoneHead()) {
    const e = _we58BibHtml(!1);
    if (!e.count) return;
    const t = document.createElement("div");
    let n = _we71LoneHead();
    ((t.innerHTML = e.html),
      Array.prototype.slice.call(t.children).forEach(function (e) {
        (n.insertAdjacentElement("afterend", e), (n = e));
      }));
  } else {
    const e = _we58BibHtml(!0);
    if (!e.count) return;
    const t = document.createElement("div"),
      n = _weDoc();
    t.innerHTML = e.html;
    let o = n.lastElementChild;
    for (; o && o.classList.contains("we-p") && !_weHasWords(o) && o.previousElementSibling;) o = o.previousElementSibling;
    Array.prototype.slice.call(t.children).forEach(function (e) {
      (o ? o.insertAdjacentElement("afterend", e) : n.appendChild(e), (o = e));
    });
  }
  e.done = !0;
}
function _we71Toast(e) {
  const t = we && we.ai && we.ai.cite71;
  if (!t || !t.done) return "";
  const n = new Set(t.ids.filter(Boolean)).size;
  return (
    (e ? "Replaced with Ramz’s words" : "Ramz’s words are in") +
    ", with " +
    n +
    " source" +
    (1 === n ? "" : "s") +
    " and the list of references — Undo takes them out."
  );
}
function _we78Insets() {
  const e = document.createElement("div");
  ((e.style.cssText =
    "position:fixed;left:0;top:0;visibility:hidden;pointer-events:none;padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)"),
    document.body.appendChild(e));
  const t = getComputedStyle(e),
    n = { l: parseFloat(t.paddingLeft) || 0, r: parseFloat(t.paddingRight) || 0 };
  return (e.remove(), n);
}

weGuideOpen = (function (e) {
  return function () {
    const t = e.apply(this, arguments);
    try {
      const e = document.getElementById("wgGateText");
      e && "function" == typeof _a81ResearchWords && (e.textContent = _a81ResearchWords());
    } catch (e) {}
    return t;
  };
})(weGuideOpen);

