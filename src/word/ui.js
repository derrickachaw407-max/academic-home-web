/* The Word editor's screens: the top, the tabs and their tools, menus, search, the phone's tool row and panel, the bottom bar. */
const WX = { tab: "text", bar: "full", kept: [], rows: [], st: { style: "", font: "", size: 12, align: "left", list: "", words: 0 }, plus: false, stack: [], keys: false, kbh: 0, peek: false };
const _wxId = (id) => document.getElementById(id);
const _wxEd = () => _wxId("wordEd");
const _wxEl = (html) => { const d = document.createElement("div"); d.innerHTML = html; return d.firstElementChild; };
const _wxSel = (k) => '<span class="wx-l" aria-hidden="true">' + k + "</span>";

/* ---------- every tool, once ----------
   n name, i picture or g letters, f what it does, m its menu, h a second menu beside it, on pressed or not, no out of reach or not,
   k keys, w other words Search knows it by, c the phone's panel makes room for the page after it */
const WX_T = {
  paste: { n: "Paste", i: "paste", f: () => we58Paste(false), h: "paste", k: "+V", c: 1, w: "clipboard" },
  cut: { n: "Cut", i: "cut", f: () => we58Cut(), k: "+X", no: (s) => !s.words, w: "clipboard" },
  copy: { n: "Copy", i: "copy", f: () => we58Copy(), k: "+C", no: (s) => !s.words, w: "clipboard" },
  paint: { n: "Copy the look", i: "paint", f: () => we58Painter(), on: () => !!WE58.painter, c: 1, w: "format painter copy formatting" },
  style: { n: "Style", m: "style", w: "styles gallery heading normal title" },
  font: { n: "Font", m: "font", w: "typeface letters" },
  size: { n: "Size", m: "size", w: "font size" },
  grow: { n: "Bigger text", g: 'A<sup>+</sup>', f: () => weGrow(1), w: "increase font size" },
  shrink: { n: "Smaller text", g: 'A<sup>−</sup>', f: () => weGrow(-1), w: "decrease font size" },
  b: { n: "Bold", g: "<b>B</b>", f: () => weFormat("bold"), on: (s) => s.b, k: "+B", w: "thick dark" },
  i: { n: "Italic", g: "<i>I</i>", f: () => weFormat("italic"), on: (s) => s.i, k: "+I", w: "slant" },
  u: { n: "Underline", g: "<u>U</u>", f: () => weFormat("underline"), on: (s) => s.u, k: "+U", w: "line under" },
  s: { n: "Strike-out", g: "<s>S</s>", f: () => weFormat("strikeThrough"), on: (s) => s.s, w: "strikethrough cross out" },
  sup: { n: "Superscript", g: "x²", f: () => weFormat("superscript"), on: (s) => s.sup, k: "+Shift+=" },
  sub: { n: "Subscript", g: "x₂", f: () => weFormat("subscript"), on: (s) => s.sub, k: "+=" },
  color: { n: "Text colour", g: '<span class="wx-ca">A</span>', m: "color", w: "font color" },
  hl: { n: "Highlight", i: "hl", m: "hl", w: "marker yellow" },
  list: { n: "Bullets", i: "list", f: () => weList("bullet"), on: (s) => s.list === "bullet", k: "+Shift+L", w: "list dots" },
  num: { n: "Numbering", i: "num", f: () => weList("number"), on: (s) => s.list === "number", w: "numbered list" },
  lists: { n: "Lists", i: "list", m: "lists", on: (s) => !!s.list },
  levels: { n: "List levels", i: "levels", m: "levels", w: "multilevel list numbers signs start again at 1 number headings" },
  inL: { n: "Indent less", i: "inL", f: () => weIndentP(-1), k: "+Shift+M", w: "decrease indent" },
  inR: { n: "Indent more", i: "inR", f: () => weIndentP(1), k: "+M", w: "increase indent" },
  al: { n: "Align left", i: "al", f: () => weAlign("left"), on: (s) => s.align === "left", k: "+L" },
  ac: { n: "Centre", i: "ac", f: () => weAlign("center"), on: (s) => s.align === "center", k: "+E", w: "center align middle" },
  ar: { n: "Align right", i: "ar", f: () => weAlign("right"), on: (s) => s.align === "right", k: "+R" },
  aj: { n: "Justify", i: "aj", f: () => weAlign("justify"), on: (s) => s.align === "justify", k: "+J", w: "align both sides" },
  align: { n: "Alignment", i: "al", m: "align" },
  sp: { n: "Line spacing", i: "sp", m: "sp", w: "double spacing single spacing" },
  kase: { n: "Change case", i: "cs", m: "kase", k: "Shift+F3", w: "capitals uppercase lowercase" },
  clear: { n: "Clear formatting", i: "clr", f: () => weClearFmt(), k: "+Space", w: "remove formatting plain" },
  bdr: { n: "Borders", i: "bdr", m: "bdr" },
  shd: { n: "Shading", i: "shd", m: "shd" },
  dir: { n: "Writing direction", i: "rtl", m: "dir", on: (s) => !!s.rtl, w: "right to left arabic hebrew urdu persian" },
  marks: { n: "Paragraph marks", i: "para", f: () => weMarks(), on: () => _wxEd().classList.contains("we-marks"), w: "show formatting marks" },
  all: { n: "Select all", i: "all", f: () => _we58iSelectAll(), k: "+A" },
  fontset: { n: "All font settings", i: "fontw", f: () => we58FontDlg(), k: "+D", c: 1, w: "font window small capitals" },
  paraset: { n: "All paragraph settings", i: "parw", f: () => we58ParaDlg(), c: 1, w: "paragraph window indent" },

  pic: { n: "Picture", i: "pic", f: () => wePicture(), c: 1, w: "image photo" },
  table: { n: "Table", i: "table", m: "table", c: 1, w: "grid rows columns" },
  box: { n: "Text box", i: "box", f: () => wxBox(), c: 1, w: "textbox shape words beside" },
  drop: { n: "Drop cap", i: "drop", m: "drop", w: "large first letter initial" },
  bmk: { n: "Bookmark", i: "mark", f: () => wxBookmarks(), c: 1, w: "bookmarks name a place go to" },
  link: { n: "Link", i: "link", f: () => weLink(), k: "+K", c: 1, w: "web address" },
  eq: { n: "Equation", i: "eq", f: () => wxEq(), k: "Alt+=", c: 1, w: "formula maths math fraction root sum" },
  sym: { n: "Symbol", i: "sym", m: "sym", w: "special character omega" },
  date: { n: "Date", i: "date", m: "date", c: 1, w: "today time" },
  foot: { n: "Footnote", i: "foot", f: () => we58Note("foot"), k: "+Alt+F", c: 1, w: "insert note" },
  brk: { n: "Page break", i: "brk", f: () => wePageBreak(), k: "+Enter", c: 1, w: "new page" },
  blank: { n: "Blank page", i: "blank", f: () => _we58iBlankPage(), c: 1 },
  pno: { n: "Page numbers", i: "pno", m: "pno", w: "number pages" },
  cover: { n: "Cover page", i: "cover", f: () => we57Cover(), c: 1, w: "title page front page" },
  head: { n: "Header", i: "head", f: () => weHfOpen("h"), c: 1, w: "top of page" },
  feet: { n: "Footer", i: "feet", f: () => weHfOpen("f"), c: 1, w: "bottom of page" },

  marg: { n: "Margins", i: "marg", m: "marg" },
  ori: { n: "Orientation", i: "ori", m: "ori", w: "landscape portrait" },
  psize: { n: "Paper size", i: "psize", m: "psize", w: "a4 letter legal a5 size" },
  cols: { n: "Columns", i: "cols", m: "cols", w: "two three columns newspaper" },
  brks: { n: "Breaks", i: "brk", m: "brks", w: "page break section break column break" },
  lno: { n: "Line numbers", i: "lnum", m: "lno", w: "number lines" },
  hyph: { n: "Hyphenation", i: "hyph", f: () => wxHyphens(!we.data.hy), on: () => !!(we && we.data.hy), w: "hyphens cut words" },
  indents: { n: "Indents and spacing", i: "parw", m: "indents", w: "spacing before after indent left right" },

  cite: { n: "Cite a source", i: "cite", m: "cite", w: "insert citation reference" },
  srcs: { n: "Sources", i: "src", f: () => we58Sources(), c: 1, w: "manage sources" },
  cstyle: { n: "Style", i: "sty", m: "cstyle", w: "citation style apa harvard mla chicago ieee vancouver" },
  bib: { n: "Reference list", i: "bibl", m: "bib", w: "bibliography works cited" },
  endn: { n: "Endnote", i: "endn", f: () => we58Note("end"), k: "+Alt+D", c: 1 },
  notes: { n: "All notes", i: "foot", f: () => we58NotesOpen(), c: 1, w: "show notes footnotes endnotes" },
  toc: { n: "Contents", i: "cont", m: "toc", w: "table of contents" },
  cap: { n: "Caption", i: "cap", f: () => weCaptionOpen(), c: 1, w: "insert caption table figure" },
  lof: { n: "Lists of figures and tables", i: "pages", m: "lof", w: "table of figures" },
  xref: { n: "Cross-reference", i: "cross", f: () => wxCrossRef(), c: 1, w: "refer to a figure table heading number page see" },
  upd: { n: "Update all", i: "redo", f: () => weTocUpdate(), w: "update table" },

  spell: { n: "Spelling marks", i: "spell", f: () => weSpell(), on: () => _weDoc().getAttribute("spellcheck") === "true", k: "F7", w: "spell check" },
  proof: { n: "Proofread", i: "proof", f: () => weProofread(), c: 1, w: "check grammar mistakes" },
  find: { n: "Find and replace", i: "find", f: () => weFindOpen(true), k: "+H", c: 1, w: "search look for change words" },
  goto: { n: "Go to a page", i: "pno", f: () => we58GoTo(), k: "+G", c: 1 },
  count: { n: "Word count", i: "hash", f: () => weCountOpen(), c: 1, w: "count words characters" },
  speak: { n: "Read aloud", i: "speak", f: () => weReadAloud(), on: () => !!(we && we.aloud), c: 1, w: "listen speak" },
  note: { n: "Comment", i: "note", f: () => wxNote(), k: "+Alt+M", c: 1, w: "note add comment" },
  notesp: { n: "Comments", i: "note", f: () => wxReview(), on: () => !_wxId("wxRev").hidden, c: 1, w: "changes review list all comments" },
  track: { n: "Mark changes", i: "pen", f: () => wxMark(), on: () => _wxOn(), k: "+Shift+E", w: "track changes" },
  accept: { n: "Accept", i: "tick", f: () => wxSettle(true), c: 1, w: "accept change" },
  reject: { n: "Reject", i: "x", f: () => wxSettle(false), c: 1, w: "reject change" },
  compare: { n: "Compare", i: "copy", f: () => wxCompareFile(), c: 1, w: "compare two documents versions differences" },
  plain: { n: "Plainer words", i: "plain", f: () => _wxPlain(), c: 1, no: (s) => !s.words, w: "simpler simple words" },
  human: { n: "Humanizer", i: "hum", f: () => _wxSend("openHumanizer"), c: 1, w: "natural writing" },
  aid: { n: "AI detector", i: "aid", f: () => _wxSend("openAidDetector"), c: 1, w: "detect" },

  write: { n: "Write for me", i: "star", f: () => _wxAsk(), c: 1, w: "draft with ramz ask" },
  outline: { n: "Outline", i: "outl", f: () => _wxAsk(), c: 1, w: "make an outline" },
  cont: { n: "Continue writing", i: "pen", f: () => weAiRun("continue"), c: 1 },
  rewrite: { n: "Rewrite", i: "rew", m: "rewrite", c: 1, w: "improve paraphrase shorter longer" },
  fix: { n: "Fix grammar", i: "check", f: () => weAiRun("fix"), c: 1, w: "fix spelling and grammar" },
  sum: { n: "Summarize", i: "summ", f: () => weAiRun("summarize"), c: 1 },
  explain: { n: "Explain", i: "info", f: () => weAiRun("explain"), c: 1 },
  translate: { n: "Translate", i: "trans", m: "translate", c: 1, w: "language" },
  manual: { n: "Manual research", i: "open", f: () => weGuideOpen(), c: 1, w: "manual research writing papers statements" },
  ask: { n: "Ramz", i: "star", f: () => _we58AskAbout(), c: 1 },

  down: { n: "Download", i: "down", f: () => weSave(), k: "+S", c: 1, w: "save word copy" },
  share: { n: "Share", i: "share", m: "share", c: 1, w: "send" },
  print: { n: "Print", i: "print", f: () => we58File("print"), k: "+P", c: 1, w: "quick print preview" },
  saveas: { n: "Save and share", i: "saveas", f: () => we58File("copy"), k: "F12", c: 1, w: "save a copy export pdf word plain text" },
  setup: { n: "Page setup", i: "setup", f: () => wxTab("page"), w: "layout" },
  check: { n: "Check the document", i: "person", f: () => we58Check(), c: 1, w: "check for issues easy to read accessibility" },
  details: { n: "Details", i: "info", f: () => we58File("info"), c: 1, w: "info properties" },
  rename: { n: "Rename", i: "pen", f: () => we58Rename(), c: 1, w: "document name" },
  new: { n: "New", i: "plus", f: () => we58File("new"), k: "+N", c: 1, w: "blank template" },
  open: { n: "Open", i: "open", f: () => we58File("open"), k: "+O", c: 1, w: "recent browse" },
  opts: { n: "Options", i: "opts", f: () => we58Options(), c: 1, w: "settings" },
  account: { n: "Account", i: "user", f: () => we58File("account"), c: 1 },
  keys: { n: "Keyboard shortcuts", i: "keys", f: () => we58Keys(), k: "F1", c: 1, w: "help" },
  close: { n: "Close", i: "x", f: () => weClose(), c: 1 },

  view: { n: "View", i: "pages", m: "view" },
  print1: { n: "Pages", i: "pages", f: () => weView("print"), on: () => we.view === "print" && !WE58Z.ov, c: 1, w: "print layout show the pages" },
  web: { n: "One long page", i: "web", f: () => weView("web"), on: () => we.view === "web", c: 1, w: "web layout" },
  read: { n: "Read", i: "read", f: () => weView("read"), c: 1, w: "read mode" },
  full: { n: "Fill the screen", i: "full", f: () => we58Full(), on: () => _we58FullNow(), c: 1, w: "full screen" },
  focus: { n: "Only the page", i: "focus", f: () => weView("focus"), c: 1, w: "focus" },
  contents: { n: "Contents list", i: "cont", f: () => (_wxId("weNav").hidden ? weNavOpen() : weNavClose()), on: () => !_wxId("weNav").hidden, c: 1, w: "navigation pane headings pages outline" },
  ruler: { n: "Ruler", i: "ruler", f: () => weRulerToggle(), on: () => !!we.ruler, w: "rulers" },
  zoom: { n: "Zoom", i: "zoom", m: "zoom", w: "bigger smaller page width" },

  above: { n: "Row above", i: "rowA", f: () => we58TblOp("above"), w: "insert above" },
  below: { n: "Row below", i: "rowB", f: () => we58TblOp("below"), w: "insert below" },
  left: { n: "Column left", i: "colL", f: () => we58TblOp("left"), w: "insert left" },
  right: { n: "Column right", i: "colR", f: () => we58TblOp("right"), w: "insert right" },
  tdel: { n: "Delete", i: "del", m: "tdel", w: "delete the row column table" },
  tlook: { n: "Look", i: "tlook", m: "tlook", w: "table styles grid lines banded" },
  thead: { n: "Heading row", i: "thead", f: () => we58TblHeader(), on: (s) => !!s.cell && (s.cell.dataset.thdr != null ? s.cell.dataset.thdr : s.cell.dataset.hdr0) === "1", w: "repeat on each page header" },
  tshade: { n: "Cell shading", i: "shd", m: "tshade" },
  tval: { n: "Place in the cell", i: "valn", m: "tval", w: "align in the cell top centre bottom" },
  tdir: { n: "Right to left", i: "rtl", f: () => wxTblDir(), on: (s) => !!s.cell && !!s.cell.querySelector(":scope > table[dir]"), w: "table direction columns arabic hebrew" },
  teq: { n: "Equal widths", i: "eqw", f: () => we58TblEqual(), w: "distribute columns" },
};
/* ---------- the tabs: each tool in its one place. A number after a name says how soon it steps aside on a narrow screen ---------- */
const WX_TABS = [
  ["text", "Text", "home"],
  ["insert", "Insert", "insert"],
  ["page", "Page", "design layout"],
  ["cite", "Cite", "references"],
  ["check", "Check", "review"],
  ["ramz", "Ramz", "ramz"],
  ["file", "File", "file info"],
];
const WX_ROWS = {
  text: "paste,cut:9,copy:9,paint:4,|,style,font,size,grow:8,shrink:8,|,b,i,u,s:3,sup:7,sub:7,color,hl,|,list,num,levels:4,inL:5,inR:5,|,al:6,ac:6,ar:6,aj:6,align,sp:2",
  insert: "pic,table,box,link,eq,sym,date,note,foot,brk,blank,pno,cover,head,feet,drop,bmk",
  page: "looks,|,marg,ori,psize,cols,brks,indents,lno,hyph",
  cite: "cite,srcs,cstyle,bib,|,foot,endn,notes,|,toc,cap,lof,xref,upd,manual",
  check: "spell,proof,plain,|,human,aid,|,find,count:5,speak:4,check,|,notesp,track,accept,reject,compare",
  ramz: "write,outline,cont,rewrite,fix,proof,sum,explain,translate,manual",
  file: "down,saveas,print,details,rename,new,open,opts,account,close",
  table: "above,below,left,right,tdel,|,tlook,thead,tshade,tval,teq,tdir,|,cap",
};
const WX_MORE = { text: "kase,clear,bdr,shd,dir,marks,all,-,fontset,paraset", file: "share,setup,keys" };
const WX_VIEW = "print1,web,read,contents,marks,zoom,full,focus";
const WX_DOCK = { plain: "style b i u lists cite ask", chosen: "b i u color hl note ask", table: "above below left right tdel tlook ask" };
const _wxIds = (row) => row.split(/[ ,]/).filter((x) => /\w/.test(x) && x !== "looks").map((x) => x.split(":")[0]);

/* ---------- menus: each a title and its rows ---------- */
const _wxNow = (a, b) => String(a || "") === String(b || "");
const WX_M = {
  paste: () => ["Paste", [{ n: "Keep the formatting", i: "paste", k: "+V", f: () => we58Paste(false) }, { n: "Text only", i: "summ", k: "+Shift+V", f: () => we58Paste(true) }]],
  style: () => ["Style", _wxStyles().concat(["-", { n: "Change this style", i: "pen", f: () => we58StyleDlg(WX.st.style), c: 1 }])],
  font: () => {
    const own = _we58DocFonts().filter((f) => WE58_FONTS.indexOf(f) < 0 && WE_FONT_LIST.indexOf(f) < 0), all = WE_FONT_LIST.concat(WE58_FONTS.filter((f) => WE_FONT_LIST.indexOf(f) < 0)).concat(own).sort((a, b) => a.localeCompare(b));
    return ["Font", all.map((f) => ({ n: f, css: "font-family:" + _weFont(f), on: _wxNow(WX.st.font, f), f: () => weFontName(f) })), "fonts"];
  },
  size: () => ["Size", [{ in: "number", n: "Size", v: WX.st.size, min: 1, max: 400, step: 0.5, f: (v) => weFontSize(v) }].concat(WE58_SIZES.map((z) => ({ n: String(z), on: Number(WX.st.size) === z, f: () => weFontSize(z) }))), "sizes"],
  color: () => ["Text colour", [{ sw: [["", "Automatic"]].concat(WE_COLORS).map((c) => [c[0], c[1], () => weColor(c[0] || "#000000")]), any: (v) => weColor("#" + v) }]],
  hl: () => ["Highlight", [{ sw: WE_HL_LIST.map((c) => [WE_HL[c[0]], c[1], () => weHighlight(c[0])]).concat([["", "No highlight", () => weHighlight("")]]) }]],
  lists: () => ["Lists", ["list", "num", "inR", "inL", "levels"].map(_wxTool)],
  levels: () => {
    const h = _wxListHere(), L = h.p && (we.data.lists || {})[h.p.dataset.num], look = L && L[0] ? [0, 1, 2].map((l) => (L[l] || [])[1]).join("|") : "", sig = (kind, x) => { const o = _wxLevels(kind, x[1]); return [0, 1, 2].map((l) => o[l][1]).join("|"); }, fm = L && L[0] ? [0, 1, 2].map((l) => (L[l] || [])[0]).join() : "", num = !!h.p && h.p.dataset.list === "number";
    const rows = (kind) => WX_LISTS[kind].map((x, i) => ({ n: x[0], on: !!look && look === sig(kind, x) && fm === [0, 1, 2].map((l) => _wxLevels(kind, x[1])[l][0]).join(), f: () => wxListLook(kind, i) }));
    return ["List levels", rows("number").concat("-", rows("bullet"), "-", [{ n: "Start again at 1", i: "num", no: !num, f: () => wxListStart(1) }, { n: "Carry on from the list before", i: "dn", no: !num, f: () => wxListStart(null) }, { in: "number", n: "Start at", v: num ? _wxListNo(h.p) : 1, min: 0, max: 32000, step: 1, no: !num, stay: 1, f: (v) => wxListStart(v) }, "-", { n: "Number the headings", i: "outl", on: _wxHeadsOn(), f: () => wxHeadNumbers(!_wxHeadsOn()) }])];
  },
  dir: () => ["Writing direction", [{ n: "Left to right", i: "ltr", on: !WX.st.rtl, f: () => wxDir(false) }, { n: "Right to left", i: "rtl", on: !!WX.st.rtl, f: () => wxDir(true) }]],
  drop: () => { const p = WX.st.p, d = (p && p.isConnected && p.dataset.dc) || "", kind = d.replace(/\d+$/, ""), n = Number((/\d+$/.exec(d) || [3])[0]); return ["Drop cap", [["None", ""], ["In the text", "drop"], ["In the margin", "margin"]].map((k) => ({ n: k[0], on: kind === k[1], f: () => wxDropCap(k[1]) })).concat(["-", { in: "number", n: "Lines high", v: n, min: 2, max: 10, step: 1, no: !kind, stay: 1, f: (v) => wxDropCap(kind, v) }])]; },
  align: () => ["Alignment", ["al", "ac", "ar", "aj"].map(_wxTool)],
  sp: () => ["Line spacing", [1, 1.15, 1.5, 2, 2.5, 3].map((n) => ({ n: n === 1 ? "1.0" : n === 2 ? "2.0" : n === 3 ? "3.0" : String(n), on: Math.abs(_wxLine() - n) < 0.01, f: () => weSpacing(n) })).concat(["-", { n: "All paragraph settings", i: "parw", c: 1, f: () => we58ParaDlg() }])],
  kase: () => ["Change case", [["Sentence case.", "sentence"], ["lowercase", "lower"], ["UPPERCASE", "upper"], ["Capitalize Each Word", "title"]].map((c) => ({ n: c[0], f: () => weCase(c[1]) })).concat([{ n: "tOGGLE cASE", f: () => _we58iToggleCase() }])],
  bdr: () => ["Borders", [["Bottom border", "b"], ["Top border", "t"], ["Left border", "l"], ["Right border", "r"], ["Top and bottom borders", "tb"], ["Box (all round)", "box"], ["No border", "none"]].map((b) => ({ n: b[0], svg: _wxSides(b[1]), f: () => we58Border(b[1]) }))],
  shd: () => ["Shading", [{ sw: WE58_SHADES.map((c) => [c[0] ? "#" + c[0] : "", c[1], () => we58Shade(c[0])]), any: (v) => we58Shade(v) }]],
  table: () => ["Table", [{ grid: 1 }]],
  sym: () => ["Symbol", [{ ch: "°±×÷≈≠≤≥√∞µπΣΔΩαβθ½¼¾²³→←↔✓•…—–©®™€£$¢₵¥₦₹§¶" }]],
  date: () => {
    const d = new Date(), g = (o) => d.toLocaleDateString(_wxLoc(), o);
    return ["Date", [[g({ day: "numeric", month: "long", year: "numeric" }), "long"], [g({ weekday: "long", day: "numeric", month: "long", year: "numeric" }), "day"], [g(), "short"], [d.toISOString().slice(0, 10), "iso"]].map((x) => ({ n: x[0], f: () => weDate(x[1]) }))];
  },
  pno: () => ["Page numbers", [["Bottom, centre", "bottom-center"], ["Bottom, right", "bottom-right"], ["Bottom, left", "bottom-left"], ["Top, right", "top-right"], ["Top, centre", "top-center"], ["None", ""]].map((p) => ({ n: p[0], on: _wxNow(we.numbers, p[1]), f: () => weNumbers(p[1] || null) })).concat(["-"], [["3", "n"], [_wxT("Page {0}", 3), "page"], [_wxT("Page {0} of {1}", 3, 9), "pageof"]].map((p) => ({ n: p[0], on: (we.numfmt || "n") === p[1], f: () => weNumFmt(p[1]) })), ["-"], [["1, 2, 3", "decimal"], ["i, ii, iii", "lowerRoman"], ["I, II, III", "upperRoman"], ["a, b, c", "lowerLetter"], ["A, B, C", "upperLetter"]].map((p) => ({ n: p[0], on: ((_wePage().pn || {}).f || "decimal") === p[1], f: () => wxPageFmt({ f: p[1] }) })), [{ in: "number", n: "Start at", v: (_wePage().pn || {}).s != null ? _wePage().pn.s : 1, min: 0, max: 9999, step: 1, stay: 1, f: (v) => wxPageFmt({ s: v }) }])],
  marg: () => ["Margins", [["Normal", "2.54 cm all round"], ["Narrow", "1.27 cm all round"], ["Moderate", "2.54 cm top, 1.91 cm sides"], ["Wide", "2.54 cm top, 5.08 cm sides"]].map((m) => ({ n: m[0] === "Normal" ? _wxT("Normal@margins") : m[0], s: m[1], on: _wxMargin() === m[0], f: () => weMargins(m[0]) })).concat(_wxSecRow())],
  ori: () => ["Orientation", [["Portrait", "portrait"], ["Landscape", "landscape"]].map((o) => ({ n: o[0], i: o[1] === "portrait" ? "blank" : "", svg: o[1] === "landscape" ? '<path d="M3.5 6h17v12h-17z"/>' : "", on: (_wePage().w > _wePage().h) === (o[1] === "landscape"), f: () => weOrient(o[1]) })).concat(_wxSecRow())],
  psize: () => ["Paper size", [["A4", "21 × 29.7 cm"], ["Letter", "21.59 × 27.94 cm"], ["Legal", "21.59 × 35.56 cm"], ["A5", "14.8 × 21 cm"]].map((p) => ({ n: p[0] === "Letter" ? _wxT("Letter@paper") : p[0], s: p[1], on: _wxPaper() === p[0], f: () => wePaperSize(p[0]) })).concat(_wxSecRow())],
  cols: () => { const k = _wxColKind(), c = _wePage().cols, u = _we58Unit(); return ["Columns", [["One", 1, "M4 5h16v14H4z"], ["Two", 2, "M4 5h6.5v14H4zM13.5 5H20v14h-6.5z"], ["Three", 3, "M3.5 5H8v14H3.5zM10 5h4v14h-4zM16 5h4.5v14H16z"], ["Narrow on the left", "left", "M4 5h4v14H4zM11 5h9v14h-9z"], ["Narrow on the right", "right", "M4 5h9v14H4zM16 5h4v14h-4z"]].map((x) => ({ n: x[0], svg: '<path d="' + x[2] + '"/>', on: k === x[1], f: () => wxColumns(x[1]) })).concat(["-", { n: "Line between", on: !!(c && c.sep), no: !c, stay: 1, f: () => wxColSet("sep", !(c && c.sep)) }, { in: "number", n: "Space between", u: _wxT(u.n + "@unit"), v: _we58Fix((c && c.sp != null ? c.sp : 36) / u.pt, 2), min: 0, max: 5, step: 0.25, no: !c, stay: 1, f: (v) => wxColSet("sp", v * u.pt) }], _wxSecRow())]; },
  lno: () => { const l = _wePage().ln; return ["Line numbers", [["None", 0], ["Every line", 1], ["Every 5 lines", 5], ["Every 10 lines", 10]].map((x) => ({ n: x[0], on: (l ? l.by : 0) === x[1], f: () => wxLineNos(x[1] ? { by: x[1] } : null) })).concat(["-"], [["Start again on each page", "newPage"], ["Start again in each section", "newSection"], ["Carry on all through", "continuous"]].map((x) => ({ n: x[0], no: !l, on: !!l && l.re === x[1], f: () => wxLineNos({ re: x[1] }) })), [{ in: "number", n: "Start at", v: l ? l.s || 1 : 1, min: 0, max: 9999, step: 1, no: !l, stay: 1, f: (v) => wxLineNos({ s: v }) }, "-", { n: "Leave this paragraph out", on: !!WX.st.p && WX.st.p.dataset.nln === "1", no: !l, f: () => wxNoLineNo() }], _wxSecRow())]; },
  brks: () => ["Breaks", [{ n: "Page break", i: "brk", k: "+Enter", c: 1, f: () => wePageBreak() }, { n: "Column break", i: "colb", k: "+Shift+Enter", c: 1, no: !_wePage().cols, f: () => wxColBreak() }, { n: "Blank page", i: "blank", c: 1, f: () => _we58iBlankPage() }, "-"].concat(Object.keys(WX_STARTS).map((k) => ({ n: _wxT("New section") + ": " + _wxT(WX_STARTS[k].toLowerCase()), i: "sect", c: 1, f: () => _wxSecBreak(k) })), _wxSecs().length > 1 ? ["-", { n: "Remove this section break", i: "del", f: () => wxBreakOff() }] : [])],
  indents: () => {
    const p = _we58iParaNow() || { ind: 0, ri: 0, sb: 0, sa: 0 }, u = _we58Unit(), cm = (v) => _we58Fix(v / u.pt, 2), pt = (v) => String(Math.round(v * 10) / 10), r = (n, k, v, un, st) => ({ in: "number", n: n, u: _wxT(un + "@unit"), v: v, min: 0, max: k[0] === "s" ? 1584 : 25, step: st, no: p.list && k[0] !== "s", stay: 1, f: (x) => _we58iParaSet(k, x) });
    return ["Indents and spacing", [r("Indent left", "ind", cm(p.ind), u.n, 0.5), r("Indent right", "ri", cm(p.ri), u.n, 0.5), r("Spacing before", "sb", pt(p.sb), "pt", 6), r("Spacing after", "sa", pt(p.sa), "pt", 6), "-", { n: "All paragraph settings", i: "parw", c: 1, f: () => we58ParaDlg() }]];
  },
  cite: () => {
    const all = _we58S().list.slice().reverse(), kind = (e) => (WE58_SKIND.find((k) => k[0] === e.type) || ["", "Source"])[1];
    return ["Cite a source", all.slice(0, 40).map((e) => ({ n: _we58SrcLine(e), s: kind(e), c: 1, f: () => we58Cite(e.id) })).concat(all.length ? ["-"] : [], [{ n: "Add a new source", i: "plus", c: 1, f: () => we58SourceEdit("", true) }, { n: "Sources", i: "src", c: 1, f: () => we58Sources() }]), "wide"];
  },
  cstyle: () => ["Style", Object.keys(WE58_CST).map((k) => ({ n: WE58_CST[k].name, s: { apa: "(Smith, 2024)", harvard: "(Smith, 2024)", mla: "(Smith 12)", chicago: "(Smith 2024, 12)", ieee: "[1]", vancouver: "(1)" }[k], on: _we58S().style === k, f: () => we58CiteStyle(k) }))],
  bib: () => ["Reference list", [{ n: "Insert the list of references", i: "bibl", c: 1, f: () => we58Bib("insert") }, { n: "Update", i: "redo", f: () => we58Bib("update") }]],
  toc: () => ["Contents", [{ n: "Add a table of contents", i: "cont", c: 1, f: () => weTocInsert("toc") }, { n: "Update", i: "redo", f: () => weTocUpdate() }, { n: "Remove", i: "del", f: () => weTocRemoveFirst() }]],
  lof: () => ["Lists of figures and tables", [{ n: "List of figures", i: "pic", c: 1, f: () => weTocInsert("figures") }, { n: "List of tables", i: "table", c: 1, f: () => weTocInsert("tables") }]],
  rewrite: () => ["Rewrite", ["improve", "shorter", "longer", "simpler", "formal", "friendly", "paraphrase", "academic", "confident", "plain", "bullets", "prose"].map((a) => ({ n: WE_AI_NAMES[a], c: 1, f: () => weAiRun(a) }))],
  translate: () => ["Translate", WE_LANGS.map((l) => ({ n: l, c: 1, f: () => weAiRun("translate", l) })), "langs"],
  share: () => ["Share", [{ n: "Word file", s: ".docx", i: "pno", c: 1, f: () => _wxSaveAs("docx") }, { n: "PDF", s: ".pdf", i: "copy", c: 1, f: () => _wxSaveAs("pdf") }]],
  zoom: () => ["Zoom", _wePhone() ? [{ n: "Smaller text", g: "A−", f: () => wxReadSize(-1), stay: 1 }, { n: "Bigger text", g: "A+", f: () => wxReadSize(1), stay: 1 }] : [["Page width", "width", "web"], ["One page", "page", "blank"], ["100%", "100", "zoom"]].map((z) => ({ n: z[0], i: z[2], on: !!we.z58 && we.z58.m === z[1], f: () => we58ZoomFit(z[1]) }))],
  view: () =>
    ["View", ["print1", "web", "read", "-", "full", "focus", "-", "contents", "ruler", "marks", "-"].map((t) => (t === "-" ? t : _wxTool(t))).filter((x) => x !== WX_T.full || _we58FullOk()).concat([
      { n: "Page width", i: "zoom", on: !!we.z58 && we.z58.m === "width", f: () => we58ZoomFit("width") }, { n: "One page", i: "blank", on: !!we.z58 && we.z58.m === "page", f: () => we58ZoomFit("page") }, { n: "Several pages", i: "pages", on: !!WE58Z.ov, f: () => we58Pages(2) }, "-",
      { n: "Tool bar", seg: [["One row", "full"], ["All rows", "all"], ["Tabs only", "tabs"], ["Hidden", "auto"]].map((b) => [b[0], WX.bar === b[1], () => we58Rib(b[1])]) },
    ])],
  tdel: () => ["Delete", [["Delete the row", "delrow"], ["Delete the column", "delcol"], ["Delete the table", "del"]].map((d) => ({ n: d[0], f: () => we58TblOp(d[1]) }))],
  tlook: () => ["Look", [["Grid", "grid"], ["Lines", "lines"], ["Academic", "academic"], ["Banded", "banded"], ["No lines", "none"]].map((l) => ({ n: l[0], tb: l[1], on: !!WX.st.cell && WX.st.cell.dataset.tlook === l[1], f: () => we58TblLook(l[1]) }))],
  tshade: () => ["Cell shading", [{ sw: WE58_SHADES.map((c) => [c[0] ? "#" + c[0] : "", c[1], () => we58TblShade(c[0])]), any: (v) => we58TblShade(v) }]],
  tval: () => ["Place in the cell", [["Top", "top"], ["Centre", "center"], ["Bottom", "bottom"]].map((v) => ({ n: v[0], f: () => we58TblAlign(v[1]) }))],
  more: () => ["More", (WX.over || []).map(_wxTool).concat(WX.over && WX.over.length ? ["-"] : [], (WX_MORE[WX.tab] || "").split(",").filter(Boolean).map((t) => (t === "-" ? t : _wxTool(t))), WX.kept.length ? ["-", { n: "Kept tools", i: "keep", m: "kept" }] : [])],
  kept: () => ["Kept tools", WX.kept.map((id) => ({ n: WX_T[id].n, i: WX_T[id].i, g: WX_T[id].g, on: true, stay: 1, f: () => wxKeep(id) }))],
  keep: () => [WX_T[WX.held].n, [{ n: WX.kept.indexOf(WX.held) < 0 ? "Keep at the top" : "Take from the top", i: "keep", f: () => wxKeep(WX.held) }].concat(WX_T[WX.held].h ? ["-"].concat(WX_M[WX_T[WX.held].h]()[1]) : [])],
  page: () => _wxCtx(),
  citation: () => _wxCitation(),
};
function _wxTool(id) {
  const t = WX_T[id];
  return { n: t.n, i: t.i, g: t.g, k: t.k, m: t.m, f: t.f, c: t.c, on: t.on ? !!t.on(WX.st) : null, no: t.no ? !!t.no(WX.st) : false };
}
function _wxStyles() {
  const st = we.data.styles || {}, first = WE_GALLERY.filter((k) => st[k] || k === we.data.default), rest = Object.keys(st).filter((k) => first.indexOf(k) < 0);
  if (first.indexOf(we.data.default) < 0) first.unshift(we.data.default);
  const row = (k) => {
    const s = st[k] || {}, ink = s.c && s.c !== "000000" ? "#" + String(s.c).replace("#", "") : "";
    return { n: _weStyleName(k, s), on: WX.st.style === k, x: () => wxMenu("one", null, k), xn: "Change", css: (s.f ? "font-family:" + _weFont(s.f) + ";" : "") + "font-size:" + Math.max(14, Math.min(22, (s.sz || 11) * 1.25)) + "px;font-weight:" + (s.b ? 700 : 400) + ";" + (s.i ? "font-style:italic;" : "") + (s.u ? "text-decoration:underline;" : "") + (s.caps ? "text-transform:uppercase;" : "") + (s.sc ? "font-variant:small-caps;" : "") + (ink ? "--ink:" + ink : ""), f: () => weSetStyle(k) };
  };
  return first.map(row).concat(rest.length ? ["-"] : [], rest.map(row));
}
WX_M.one = (k) => [_weStyleName(k, we.data.styles[k]), [{ n: "Match the chosen words", i: "paint", f: () => we58StyleMatch(k) }, { n: "Change this style", i: "pen", c: 1, f: () => we58StyleDlg(k) }]];
const _wxSecRow = () => (_wxSecs().length > 1 ? ["-", { n: "For", seg: [["This section", !we.allsec, () => { we.allsec = 0; }], ["Whole document", !!we.allsec, () => { we.allsec = 1; }]], stay: 1 }] : []);
const _wxListNo = (p) => { let n = 0; const all = _wxListHere().all, l = _wxLv(p); for (const q of all) { if (_wxLv(q) < l) n = 0; else if (_wxLv(q) === l) n++; if (q === p) break; } const d = ((we.data.lists || {})[p.dataset.num] || {})[l]; return n + (d && d[2] != null ? d[2] : 1) - 1; };
const _wxLine = () => { const p = WX.st.p; return p && p.isConnected ? Number(p.dataset.ls || _weStyleOf(p.dataset.style).line || 1) : 0; };
const _wxPaper = () => { const p = _wePage(), a = Math.min(p.w, p.h), b = Math.max(p.w, p.h); return Object.keys(WE_PAPERS).find((k) => Math.abs(a - WE_PAPERS[k][0]) < 2 && Math.abs(b - WE_PAPERS[k][1]) < 2) || ""; };
const _wxMargin = () => { const p = _wePage(); return Object.keys(WE_MARGINS).find((k) => { const m = WE_MARGINS[k]; return Math.abs(p.mt - m[0]) < 1 && Math.abs(p.mr - m[1]) < 1 && Math.abs(p.mb - m[2]) < 1 && Math.abs(p.ml - m[3]) < 1; }) || ""; };
function _wxSides(s) {
  const on = (k) => s === "box" || s === k || (s === "tb" && (k === "t" || k === "b")), l = (k, d) => '<path d="' + d + '"' + (on(k) ? "" : ' class="wx-dim"') + "/>";
  return l("t", "M4.5 4.5h15") + l("b", "M4.5 19.5h15") + l("l", "M4.5 4.5v15") + l("r", "M19.5 4.5v15");
}

/* ---------- drawing rows, buttons and tiles ---------- */
const _wxKeys = (k) => (!k ? "" : k[0] === "+" ? _we58Mod() + k : k);
const _wxMark = (t, s) => (t.svg ? '<svg class="wx-ic" width="' + s + '" height="' + s + '" viewBox="0 0 24 24" aria-hidden="true">' + t.svg + "</svg>" : t.g ? _wxSel(t.g) : t.i ? wxIc(t.i, s) : "");
function _wxDraw(rows) {
  const e = _weEsc, keep = (o) => WX.rows.push(o) - 1;
  return rows.map((x) => {
    if (x === "-") return "<hr>";
    if (x.sw) return '<div class="wx-sws">' + x.sw.map((c) => '<button type="button" class="wx-sw' + (c[0] ? "" : " wx-none") + '" role="menuitem" data-x="' + keep({ f: c[2] }) + '" aria-label="' + e(c[1]) + '" title="' + e(c[1]) + '" style="--sw:' + e(c[0] || "transparent") + '"></button>').join("") + (x.any ? '<label class="wx-sw wx-any" title="More colours" style="--sw:transparent">' + wxIc("plus", 20) + '<input type="color" aria-label="More colours" value="#1F4E79" data-any="' + keep({ f: x.any }) + '"></label>' : "") + "</div>";
    if (x.ch) return '<div class="wx-chs">' + Array.from(x.ch).map((c) => '<button type="button" role="menuitem" data-x="' + keep({ f: () => weSymbol(c), stay: 1 }) + '">' + e(c) + "</button>").join("") + "</div>";
    if (x.grid) return '<div class="wx-grid" role="group">' + Array.from({ length: 64 }, (_, i) => { const r = (i >> 3) + 1, c = (i & 7) + 1; return '<button type="button" role="menuitem" data-r="' + r + '" data-c="' + c + '" data-x="' + keep({ f: () => weTableInsert(r, c), c: 1 }) + '" aria-label="' + r + " × " + c + '"></button>'; }).join("") + '</div><p class="wx-gn" aria-live="polite"></p>';
    if (x.seg) return '<div class="wx-segr"><b>' + e(x.n) + '</b><div class="wx-seg">' + x.seg.map((s) => '<button type="button" role="menuitemradio" aria-checked="' + !!s[1] + '" data-x="' + keep({ f: s[2], stay: x.stay }) + '">' + e(s[0]) + "</button>").join("") + "</div></div>";
    if (x.in) return '<label class="wx-in"><b>' + e(x.n) + "</b>" + '<input type="text" inputmode="decimal" autocomplete="off" value="' + e(String(x.v)) + '"' + (x.no ? " disabled" : "") + ' data-in="' + keep(x) + '">' + (x.u ? "<small>" + e(x.u) + "</small>" : "") + '<span class="wx-step"><button type="button" data-st="-1" aria-label="Less"' + (x.no ? " disabled" : "") + '>−</button><button type="button" data-st="1" aria-label="More"' + (x.no ? " disabled" : "") + ">+</button></span></label>";
    const t = x.tb ? '<span class="wx-tl" data-look="' + x.tb + '"><i></i><i></i><i></i></span>' : _wxMark(x, 20);
    return '<div class="wx-r"><button type="button" class="wx-row" role="' + (x.on == null ? "menuitem" : "menuitemradio") + '"' + (x.on == null ? "" : ' aria-checked="' + !!x.on + '"') + (x.no ? " disabled" : "") + ' data-x="' + keep(x) + '">' + t + "<b" + (x.css ? ' style="' + e(x.css) + '"' : "") + ">" + e(x.n) + "</b>" + (x.s ? "<small>" + e(x.s) + "</small>" : "") + (x.k && !_wePhone() ? "<kbd>" + e(_wxKeys(x.k)) + "</kbd>" : "") + (x.m ? wxIc("chev", 15) : x.on ? wxIc("tick", 18) : "") + "</button>" + (x.x ? '<button type="button" class="wx-dots" data-x="' + keep({ f: x.x, stay: 2 }) + '" aria-label="' + e(x.xn) + '">' + wxIc("more", 18) + "</button>" : "") + "</div>";
  }).join("");
}
// a tool as a button in a row: names show where there is room for them
function _wxBtn(id, rank, named) {
  const t = WX_T[id], tip = _wxT(t.n) + (t.k ? " (" + _wxKeys(t.k) + ")" : ""), lab = id === "style" || id === "font" || id === "size", att = ' data-t="' + id + '"' + (rank ? ' data-p="' + rank + '"' : "") + (t.m ? ' aria-haspopup="menu"' : "") + (t.on ? ' aria-pressed="false"' : "") + ' aria-label="' + _weEsc(t.n) + '"';
  if (lab) return '<button type="button" class="wx-pick wx-' + id + '"' + att + ' title="' + _weEsc(tip) + '"><span data-v="' + id + '"></span>' + wxIc("dn", 14) + "</button>";
  return '<button type="button" class="wx-b' + (named ? " wx-nb" : "") + '"' + att + (named ? "" : ' title="' + _weEsc(tip) + '"') + ">" + _wxMark(t, named ? 21 : 20) + (named ? "<b>" + _weEsc(_wxT(t.n)) + "</b>" : t.m && id !== "align" ? "" : "") + (t.m && !named ? wxIc("dn", 11) : "") + "</button>" + (t.h && !named ? '<button type="button" class="wx-arr" data-h="' + id + '" aria-haspopup="menu" aria-label="' + _weEsc(t.n) + '">' + wxIc("dn", 11) + "</button>" : "");
}
function _wxLine1(tab) {
  const named = tab !== "text";
  return WX_ROWS[tab].split(",").map((x) => {
    if (x === "|") return '<i class="wx-v"></i>';
    if (x === "looks") return _wxLooks(44);
    const p = x.split(":");
    return _wxBtn(p[0], p[1], named);
  }).join("");
}
// the looks of the document, each a small page of its own
function _wxLooks(w) {
  const now = we.design || "file", s = w / 300, one = (k, n, ti, h1, tx) => '<button type="button" class="wx-look" aria-pressed="' + (now === k) + '" data-k="' + k + '"><span class="wx-lp" style="width:' + w + "px;height:" + Math.round(w * (w < 60 ? 0.92 : 1.05)) + 'px"><span style="transform:scale(' + s + ')"><u style="' + ti + '">Title</u><em style="' + h1 + '">Heading</em><i style="' + tx + '">Words in a paragraph, set the way this look sets them.</i></span></span><b>' + _wxT(n) + "</b></button>";
  const css = (d, z) => { const f = (k) => { const c = d[k] || {}; return "font-family:" + _weEsc(_weFont(c.f || "")) + ";font-size:" + Math.round((c.sz || 12) * z) + "px;font-weight:" + (c.b ? 700 : 400) + ";font-style:" + (c.i ? "italic" : "normal") + ";text-align:" + (c.align || "left") + ";color:" + (c.c ? "#" + c.c : "#101010"); }; return [f("Title"), f("Heading1"), f("Normal")]; };
  return '<div class="wx-looks" role="group" aria-label="Look of the document">' + Object.keys(WE57_DESIGNS).map((k) => one(k, WE57_DESIGNS[k].name, ...css(WE57_DESIGNS[k].styles, 1.5))).join("") + (we.styles0 && Object.keys(we.styles0).length ? one("file", "As it came", ...css(Object.assign({ Normal: we.styles0[we.data.default] }, we.styles0), 1.5)) : "") + "</div>";
}

/* ---------- the tool bar on a laptop and iPad ---------- */
function wxTools() {
  const box = _wxId("wxTools"); if (!box || !we || _wePhone()) return;
  const all = WX.bar === "all";
  box.classList.toggle("wx-allrows", all); box.dataset.tab = WX.tab;
  if (all) box.innerHTML = WX_TABS.filter((t) => t[0] !== "file").concat(WX.st.cell ? [["table", "Table"]] : []).map((t) => '<section aria-label="' + t[1] + '"><h3>' + t[1] + "</h3><div>" + (t[0] === "text" ? _wxLine1("text") + _wxIds(WX_MORE.text).map((id) => _wxBtn(id)).join("") : _wxLine1(t[0])) + "</div></section>").join("");
  else box.innerHTML = '<div class="wx-line">' + _wxLine1(WX.tab) + '<button type="button" class="wx-b wx-mo" id="wxMore" aria-haspopup="menu" aria-label="More">' + wxIc("more", 20) + "</button></div>";
  wxTabs(); wxPaint(); wxFit();
}
// what doesn't fit steps aside, in the same order, under More
function wxFit() {
  const box = document.querySelector("#wxTools .wx-line"); if (!box || WX.bar === "all") return;
  const mo = _wxId("wxMore"), al = box.querySelector('[data-t="align"]'), set = (b, on) => { b.hidden = !on; const n = b.nextElementSibling; if (n && n.classList.contains("wx-arr")) n.hidden = !on; };
  const bs = Array.from(box.querySelectorAll("[data-t]")), pad = parseFloat(getComputedStyle(box).paddingInlineEnd) || 0, over = () => { const k = Array.from(box.children).filter((c) => !c.hidden).pop(), r = box.getBoundingClientRect(), l = k.getBoundingClientRect(); return box.scrollWidth > box.clientWidth + 1 || (_wxRtl() ? l.left < r.left + pad - 1 : l.right > r.right - pad + 1); }, more = !!(WX_MORE[WX.tab] || WX.kept.length);
  bs.forEach((b) => set(b, b !== al)); mo.hidden = !more; box.querySelectorAll(".wx-v").forEach((v) => (v.hidden = false));
  const out = [], named = WX.tab !== "text";
  box.classList.remove("wx-near"); if (named && over()) box.classList.add("wx-near"); // names a little closer, before any of them steps aside
  if (over()) {
    box.classList.remove("wx-near"); mo.hidden = false;
    if (WX.tab === "text") for (let p = 9; p > 0 && over(); p--) { bs.filter((b) => b.dataset.p === String(p)).forEach((b) => { set(b, false); out.push(b); }); if (p === 6 && al) set(al, true); }
    else for (let i = bs.length - 1; i > 0 && over(); i--) { set(bs[i], false); out.push(bs[i]); }
  }
  WX.over = bs.filter((b) => out.indexOf(b) >= 0 && !(al && !al.hidden && b.dataset.p === "6")).map((b) => b.dataset.t);
  let last = null; Array.from(box.children).forEach((c) => { if (c.classList.contains("wx-v")) { c.hidden = !last || last.classList.contains("wx-v"); if (!c.hidden) last = c; } else if (!c.hidden) last = c; });
}
function wxTabs() {
  const box = _wxId("wxTabs"), tabs = WX_TABS.concat(WX.st.cell ? [["table", "Table"]] : []), now = WX.bar === "tabs" && !WX.peek ? "" : WX.tab, key = tabs.length + now;
  if (!box || box.dataset.k === key) return;
  box.dataset.k = key;
  box.innerHTML = tabs.map((t) => '<button type="button" class="wx-tab" role="tab" data-tab="' + t[0] + '" aria-selected="' + (now === t[0]) + '"' + (WX.tab === t[0] ? "" : ' tabindex="-1"') + ">" + t[1] + "</button>").join("");
}
function wxTab(id) {
  if (!we) return;
  wxShut();
  if (_wePhone()) { if (id === "page" && !WX.plus) wxPlus(); WX.tab = id; WX.stack = []; return wxPanel(); }
  if (id === "file") return we58File("info");
  if (WX.bar === "tabs" || WX.bar === "auto") { WX.peek = !(WX.peek && WX.tab === id); _wxEd().classList.toggle("wx-peek", WX.peek); }
  WX.tab = id; we.tab = id; wxTools();
}
function we58Rib(mode, quiet) {
  const ed = _wxEd(); if (!ed) return;
  WX.bar = /^(all|tabs|auto)$/.test(mode) ? mode : "full"; WX.peek = false;
  ed.dataset.bar = WX.bar; ed.classList.remove("wx-peek");
  try { localStorage.setItem("mc_we58_rib", WX.bar); } catch (e) {}
  if (!quiet) { wxTools(); setTimeout(_weFit, 0); }
}
function wxPeek() { WX.peek = true; _wxEd().classList.add("wx-peek"); wxTools(); }
function _wxPeekOff() { if (WX.peek) { WX.peek = false; _wxEd().classList.remove("wx-peek"); wxTabs(); } }

/* ---------- what is pressed, chosen and in reach ---------- */
function _weToolState() {
  if (!we) return;
  const g = getSelection(), s = WX.st, doc = _weDoc();
  if (g.rangeCount && doc.contains(g.anchorNode)) {
    const q = (c) => { try { return document.queryCommandState(c); } catch (e) { return false; } }, p = _weParaOf(g.anchorNode), cell = _weCellHere(), tb = cell && cell.closest(".we-tbl"), r = g.getRangeAt(0);
    Object.assign(s, { b: q("bold"), i: q("italic"), u: q("underline"), s: q("strikeThrough"), sup: q("superscript"), sub: q("subscript"), p: p, style: p ? p.dataset.style || we.data.default : we.data.default, rtl: !!p && p.dataset.rtl === "1", align: p ? _wxAlignOf(p) : "left", list: (p && p.dataset.list) || "", size: _weSizeHere() || s.size, font: _wxFont(g.anchorNode) || s.font, cell: tb && !tb.classList.contains("we-tbl-locked") ? tb : null, words: r.collapsed ? 0 : (g.toString().replace(/\u200b/g, "").trim().match(/\S+/g) || []).length || (r.toString() ? 1 : 0) });
  } else if (!s.style) Object.assign(s, { style: we.data.default, size: (_weStyleOf(we.data.default) || {}).sz || 11, font: (_weStyleOf(we.data.default) || {}).f || "" });
  wxPaint();
}
function _wxFont(n) {
  const e = n.nodeType === 3 ? n.parentNode : n, f = String(getComputedStyle(e).fontFamily || "").split(",")[0].replace(/[\x27\x22]/g, "").trim();
  return WE58_FONTS.concat(WE_FONT_LIST, _we58DocFonts()).find((k) => k.toLowerCase() === f.toLowerCase()) || f;
}
function wxPaint() {
  const ed = _wxEd(), s = WX.st; if (!we || ed.hidden) return;
  const cell = !!s.cell; if (WX.cell !== cell) { WX.cell = cell; if (!cell && WX.tab === "table") { WX.tab = "text"; wxTools(); } else if (WX.bar === "all") wxTools(); else wxTabs(); }
  wxDock();
  ed.querySelectorAll("[data-t]").forEach((b) => { const t = WX_T[b.dataset.t]; if (!t) return; if (t.on) b.setAttribute("aria-pressed", String(!!t.on(s))); if (t.no) b.disabled = !!t.no(s); });
  const lab = { style: _weStyleName(s.style, (we.data.styles || {})[s.style]), font: s.font, size: String(s.size).replace(/\.0$/, "") };
  ed.querySelectorAll("[data-v]").forEach((v) => { const k = v.dataset.v; if (v.textContent !== lab[k]) v.textContent = lab[k]; if (k === "font") v.style.fontFamily = _weFont(s.font); });
  _we58Words(); _weSavedLabel();
}
function _weSavedLabel() {
  const e = _wxId("weSaved"); if (!e || !we) return;
  const n = WX.st.words, t = _wePhone() && n ? n.toLocaleString() + (n === 1 ? " word chosen" : " words chosen") : we.saving ? "Saving…" : we.unkept ? "Not saved on this " + _deviceWord() : _wePhone() && _wxOn() ? "Changes are marked" : we.dirty || we.savedAt ? "Saved on this " + _deviceWord() : we.isNew ? "New document" : "No changes yet";
  if (e.textContent !== t) e.textContent = t;
}
function _weHistoryButtons() {
  _wxEd().querySelectorAll("#weUndo, .wx-un").forEach((b) => (b.disabled = !we || !we.undo.length));
  _wxId("weRedo").disabled = !we || !we.redo.length;
}

/* ---------- menus ---------- */
function wxMenu(name, at, arg) {
  if (!we) return;
  const m = WX_M[name](arg); if (!m) return;
  _weKeep();
  if (_wePhone()) return wxPlus({ name: name, arg: arg });
  const pop = _wxId("wxPop"), again = !pop.hidden, back = again && at == null ? WX.menu : null;
  if (again && at && WX.menuAt === at && WX.menu && WX.menu.name === name) return wxShut();
  WX.rows = []; WX.menu = { name: name, arg: arg, back: back }; if (at) { _wxAria(WX.menuAt, false); WX.menuAt = at; _wxAria(at, true); }
  pop.className = "wx-pop" + (m[2] ? " wx-" + m[2] : ""); pop.setAttribute("aria-label", m[0]);
  pop.innerHTML = (back ? '<div class="wx-r"><button type="button" class="wx-row wx-bk" data-bk="1">' + wxIc("back", 18) + "<b>" + _weEsc(m[0]) + "</b></button></div><hr>" : "") + _wxDraw(m[1]);
  pop.hidden = false; _wxPlace(pop, WX.menuAt);
  const on = pop.querySelector('.wx-row[aria-checked="true"]'); if (on && pop.scrollHeight > pop.clientHeight) pop.scrollTop = on.offsetTop - pop.clientHeight / 2;
}
const _wxAria = (b, on) => { if (b && b.setAttribute && b.hasAttribute("aria-haspopup")) b.setAttribute("aria-expanded", String(on)); };
// beside the button that opened it, or at a point, always whole on the screen
function _wxPlace(box, at, up) {
  const z = _vz(), ed = _wxEd().getBoundingClientRect(), W = ed.width / z, H = ed.height / z, sf = _we58Safe(), r = at && at.getBoundingClientRect ? at.getBoundingClientRect() : { left: at.x, right: at.x, top: at.y, bottom: at.y };
  box.style.maxHeight = ""; const w = box.offsetWidth, x0 = (r.left - ed.left) / z, x1 = (r.right - ed.left) / z, t = (r.top - ed.top) / z, b = (r.bottom - ed.top) / z, rtl = getComputedStyle(box).direction === "rtl";
  let x = rtl ? x1 - w : x0; if (x + w > W - 12 - sf.right) x = Math.min(x1, W - 12 - sf.right) - w; box.style.left = Math.max(12 + sf.left, Math.min(x, W - w - 12 - sf.right)) + "px";
  const below = H - b - 16 - sf.bottom, above = t - 16 - sf.top, h = box.offsetHeight, down = up ? above < h && below > above : h <= below || below >= above;
  box.style.maxHeight = Math.max(120, down ? below : above) + "px"; const hh = Math.min(h, down ? below : above);
  box.style.top = (down ? b + 6 : t - hh - 6) + "px";
}
function wxShut() {
  const p = _wxId("wxPop"); if (p && !p.hidden) { p.hidden = true; p.innerHTML = ""; _wxAria(WX.menuAt, false); WX.menu = WX.menuAt = null; }
  const s = _wxId("wxSeek"); if (s) s.remove();
  wxMiniOff();
}
function _weMenusClose() { if (!_wePhone() && !WX.hold) wxShut(); }
function wxDo(id, at) {
  const t = WX_T[id]; if (!t || !we) return;
  if (t.m && !t.f) return wxMenu(t.m, at || _wxId("wxMore"));
  const c = t.c && WX.plus; wxShut();
  if (c) wxPlusOff();
  t.f(); _wxAfter();
}
const _wxAfter = () => { _wxPeekOff(); setTimeout(() => we && _weToolState(), 0); };
// a row in a menu was pressed
function _wxRun(k) {
  const x = WX.rows[k]; if (!x || x.no) return;
  if (x.stay === 2) return x.f();
  if (x.m && !x.f) return wxMenu(x.m);
  if (x.stay) { WX.hold = 1; try { x.f(); } finally { WX.hold = 0; } setTimeout(() => { _wxRedraw(); _weToolState(); }, 0); return; }
  if (_wePhone()) { if (x.c || WX.short) wxPlusOff(!x.c && WX.keys); else { WX.stack = []; setTimeout(wxPanel, 0); } } else wxShut();
  x.f(); _wxAfter();
}
function _wxRedraw() {
  const m = WX.menu; if (_wePhone()) return WX.plus && wxPanel();
  if (m && !_wxId("wxPop").hidden) { const t = _wxId("wxPop").scrollTop; WX.rows = []; _wxId("wxPop").innerHTML = (m.back ? _wxId("wxPop").firstElementChild.outerHTML + "<hr>" : "") + _wxDraw(WX_M[m.name](m.arg)[1]); _wxId("wxPop").scrollTop = t; }
}
// a tool kept at the top, beside Undo and Redo on a laptop, and at the head of the panel on a phone
function wxKeep(id) {
  const i = WX.kept.indexOf(id); if (i < 0) WX.kept.push(id); else WX.kept.splice(i, 1);
  try { localStorage.setItem("mc_wx_kept", JSON.stringify(WX.kept)); } catch (e) {}
  wxKept(); if (WX.plus) wxPanel(); wxPaint();
}
function wxKept() {
  const b = _wxId("wxKept"); if (b) b.innerHTML = WX.kept.map((id) => _wxBtn(id)).join("").replace(/wx-pick wx-(style|font|size)/g, "wx-pick wx-$1 wx-kp");
}
function _wxKeptLoad() {
  let k = null; try { k = JSON.parse(localStorage.getItem("mc_wx_kept") || "null"); if (!k) { const was = { new: "new", open: "open", quick: "print", preview: "print", spell: "spell" }; k = (JSON.parse(localStorage.getItem("mc_we58_qat") || "[]") || []).map((x) => was[x]).filter(Boolean); } } catch (e) {}
  WX.kept = Array.isArray(k) ? k.filter((id, i) => WX_T[id] && k.indexOf(id) === i) : [];
}
function _wxHold(id, at) { WX.held = id; wxMenu("keep", at); }

/* ---------- the phone: a row of eight, and a panel in the keyboard's place ---------- */
function wxDock() {
  const d = _wxId("wxDock"); if (!d || !_wePhone()) return;
  const s = WX.st, mode = s.words ? "chosen" : s.cell ? "table" : "plain", key = mode + (WX.plus ? 1 : 0) + (_wxEd().classList.contains("wx-low") ? "low" : ""), low = key.endsWith("low");
  if (d.dataset.k === key) return;
  d.dataset.k = key; d.style.setProperty("--n", WX_DOCK[mode].split(" ").length + (low ? 3 : 1));
  d.innerHTML = (low ? '<button type="button" class="wx-b wx-un" onclick="weUndo()" aria-label="Undo"' + (we && we.undo.length ? "" : " disabled") + ">" + wxIc("undo", 21) + "</button>" : "") + WX_DOCK[mode].split(" ").map((id) => (id === "style" ? '<button type="button" class="wx-b wx-aa" data-t="style" aria-haspopup="menu" aria-label="Style">Aa</button>' : _wxBtn(id))).join("") + '<button type="button" class="wx-b wx-add" id="wxAdd" aria-haspopup="dialog" aria-expanded="' + WX.plus + '" aria-label="' + (WX.plus ? "Close" : "All tools") + '">' + wxIc(WX.plus ? "x" : "plus", 22) + "</button>" + (low ? '<button type="button" class="wx-b" onclick="wxDone()" aria-label="Done">' + wxIc("tick", 21) + "</button>" : "");
}
// the keyboard or the tools put away
function wxDone() { if (WX.plus) return wxPlusOff(); try { document.activeElement.blur(); } catch (e) {} }
function wxPlus(page) {
  const doc = _weDoc(), had = document.activeElement === doc; _weKeep();
  if (!WX.plus) { WX.keys = _wxEd().classList.contains("we-kb"); WX.short = !!page; WX.stack = []; WX.plus = true; doc.inputMode = "none"; if (had) { doc.blur(); doc.focus({ preventScroll: true }); _weBack(); } else if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }
  if (page) WX.stack.push(page);
  _wxEd().classList.add("wx-open"); _wxId("wxPlus").hidden = false; wxPanel(); wxDock(); wxPaint(); _weVV(); setTimeout(_weCaretIntoView, 60);
}
function wxPlusOff(keys) {
  if (!WX.plus) return;
  const doc = _weDoc(); WX.plus = false; WX.stack = []; doc.inputMode = ""; doc.removeAttribute("inputmode");
  _wxId("wxPlus").innerHTML = ""; wxDock(); clearTimeout(WX.waitT);
  if (keys) { WX.wait = true; WX.waitT = setTimeout(_wxGap, 500); doc.blur(); doc.focus({ preventScroll: true }); _weBack(); } else _wxGap();
}
// the place the tools stood in closes once the keyboard has filled it
function _wxGap() { clearTimeout(WX.waitT); WX.wait = false; if (WX.plus) return; _wxEd().classList.remove("wx-open"); _wxId("wxPlus").hidden = true; _weVV(); }
const _wxTile = (id) => { const t = WX_T[id]; return '<button type="button" class="wx-tile" data-t="' + id + '"' + (t.on ? ' aria-pressed="false"' : "") + ">" + _wxMark(t, 24) + "<b>" + _weEsc(t.n) + "</b></button>"; };
const _wxTiles = (ids) => '<div class="wx-tiles">' + ids.map(_wxTile).join("") + "</div>";
const _wxSegs = (ids) => '<div class="wx-seg wx-sgt">' + ids.split(" ").map((id) => '<button type="button" data-t="' + id + '" aria-pressed="false" aria-label="' + _weEsc(WX_T[id].n) + '">' + _wxMark(WX_T[id], 21) + "</button>").join("") + "</div>";
function wxPanel() {
  const box = _wxId("wxPlus"); if (!box || !WX.plus) return;
  const pg = WX.stack[WX.stack.length - 1], sc = box.querySelector(".wx-pb"), top = sc && !pg && box.dataset.tab === WX.tab ? sc.scrollTop : 0; WX.rows = []; box.dataset.tab = WX.tab;
  if (pg) { const m = WX_M[pg.name](pg.arg); box.innerHTML = '<div class="wx-ph">' + (WX.short && WX.stack.length === 1 ? "" : '<button type="button" class="wx-tb" data-bk="1" aria-label="Back">' + wxIc("back", 21) + "</button>") + "<h2>" + _weEsc(m[0]) + '</h2></div><div class="wx-pb wx-list' + (m[2] ? " wx-" + m[2] : "") + '" role="menu">' + _wxDraw(m[1]) + "</div>"; const on = box.querySelector('.wx-row[aria-checked="true"]'); if (on) { const b = box.querySelector(".wx-pb"); b.scrollTop = Math.max(0, on.offsetTop - b.offsetTop - 80); } return wxPaint(); }
  const t = WX.tab === "table" && !WX.st.cell ? (WX.tab = "text") : WX.tab; let h = WX.kept.length ? '<div class="wx-kr">' + WX.kept.map((id) => _wxBtn(id)).join("") + "</div>" : "";
  if (t === "text") h += '<div class="wx-two">' + _wxBtn("font") + '<span class="wx-stp"><button type="button" data-t="shrink" aria-label="Smaller text">−</button><button type="button" data-t="size" data-v="size" aria-haspopup="menu" aria-label="Size"></button><button type="button" data-t="grow" aria-label="Bigger text">+</button></span></div>' + _wxSegs("b i u s sup sub") + _wxSegs("al ac ar aj inL inR") + _wxTiles("color,hl,list,num,sp,bdr,shd,kase,clear,cut,copy,paste,paint,all,fontset,paraset".split(","));
  else if (t === "page") h += _wxLooks(Math.min(78, Math.floor((innerWidth - 70) / 4))) + _wxTiles(_wxIds(WX_ROWS.page)) + "<h3>View</h3>" + _wxTiles(_wxIds(WX_VIEW).filter((id) => id !== "full" || _we58FullOk()));
  else if (t === "check") h += _wxTiles(_wxIds(WX_ROWS.check).concat("goto"));
  else h += _wxTiles(_wxIds(WX_ROWS[t]));
  box.innerHTML = '<div class="wx-t8" role="tablist">' + WX_TABS.map((x) => '<button type="button" role="tab" data-tab="' + x[0] + '" aria-selected="' + (t === x[0]) + '">' + x[1] + "</button>").join("") + '<button type="button" id="wxFind2">' + wxIc("search", 17) + "<span>Search</span></button></div>" + '<div class="wx-pb" role="tabpanel">' + h + "</div>";
  if (top) box.querySelector(".wx-pb").scrollTop = top; wxPaint();
}
// a screen keyboard can be up only on a touch screen, with something to type in
function _wxKeyed() { const a = document.activeElement; return matchMedia("(pointer: coarse)").matches && !!a && (a.isContentEditable || a.tagName === "TEXTAREA" || a.tagName === "INPUT"); }
// the keyboard came up or went away
function _wxKb(on, h) {
  if (on) { WX.kbh = h; _wxEd().style.setProperty("--kbh", h + "px"); if (WX.wait) _wxGap(); }
  const b = _wxId("weSaveBtn"), k = on && !WX.plus && _wePhone() ? "1" : ""; if (!b || b.dataset.k === k) return;
  b.dataset.k = k; b.innerHTML = k ? wxIc("tick", 22) : wxIc("down", 20) + "<span>Download</span>"; b.setAttribute("aria-label", k ? "Done" : "Download");
}
function wxDown() {
  if (_wxId("weSaveBtn").dataset.k) return wxDone();
  weSave();
}
function _wePhoneApply() {
  const ed = _wxEd(); if (!ed) return; const on = _wePhone();
  if (ed.classList.contains("we-phone") === on && WX.was) return;
  WX.was = 1; ed.classList.toggle("we-phone", on); wxShut(); if (!on) wxPlusOff();
  if (we) { if (on) { _wxId("wxDock").dataset.k = ""; wxDock(); } else wxTools(); _weFit(); wxPaint(); }
}

/* ---------- search: any tool by its name or its old one, and the words of the document ---------- */
function _wxIndex() {
  const out = [], seen = {}, add = (id, where, old) => {
    if (seen[id]) return; seen[id] = 1; const t = WX_T[id]; out.push({ n: t.n, w: (old + " " + (t.w || "")).toLowerCase(), where: where, i: t.i, g: t.g, f: () => wxDo(id, _wxId("wxFind")) });
    if (t.m && !/^(table|sym|view|cite)$/.test(t.m)) WX_M[t.m]()[1].forEach((x) => { if (x.n && x.f) out.push({ n: _wxT(t.n) + ": " + _wxT(x.n), w: (old + " " + t.n + ": " + x.n).toLowerCase(), where: where, i: x.i || (x.g ? "" : t.i), g: x.g || (x.i ? "" : t.g), f: () => { x.f(); _wxAfter(); }, sub: 1 }); else if (x.sw) x.sw.forEach((c) => out.push({ n: _wxT(t.n) + ": " + _wxT(c[1]), w: (old + " " + t.n + ": " + c[1]).toLowerCase(), where: where, i: t.i, g: t.g, f: c[2], sub: 1 })); });
  };
  WX_TABS.forEach((t) => _wxIds(WX_ROWS[t[0]] + " " + (WX_MORE[t[0]] || "")).forEach((id) => id !== "align" && add(id, t[1], t[2])));
  _wxIds(WX_VIEW + (_wePhone() ? "" : " ruler")).forEach((id) => (id !== "full" || _we58FullOk()) && add(id, "View", "view")); add("goto", "Check", "find");
  (_wePhone() ? [] : ["One row", "All rows", "Tabs only", "Hidden"]).forEach((n, i) => out.push({ n: _wxT("Tool bar") + ": " + _wxT(n), w: "ribbon view", where: "View", i: "tbar", f: () => we58Rib(["full", "all", "tabs", "auto"][i]), sub: 1 }));
  if (WX.st.cell) _wxIds(WX_ROWS.table).forEach((id) => add(id, "Table", "table"));
  return out;
}
function _wxScore(x, q, ws) {
  const e = x.n.toLowerCase(), m = _wxT(x.n).toLowerCase(), n = m.indexOf(q) >= 0 ? m : e, all = e + " " + m + " " + x.w, at = (t, w) => new RegExp("(^|[^\\p{L}\\p{N}])" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "u").test(t), cut = x.sub ? 6 : n.length / 100;
  return n === q ? 100 : n.indexOf(q) === 0 ? 80 - cut : at(n, q) ? 60 - cut : ws.every((w) => at(all, w)) ? 40 - cut : ws.every((w) => all.indexOf(w) >= 0) ? 20 - cut : 0;
}
function wxSearch() {
  if (!we) return; _weKeep(); const was = _wxId("wxSeek"); wxShut(); if (was) return; wxPlusOff();
  const box = _wxEl('<div class="wx-seek" id="wxSeek" role="dialog" aria-label="Search"><div class="wx-sq">' + wxIc("search", 20) + '<input type="search" id="wxQ" placeholder="Search" aria-label="Search" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="wxHits"><button type="button" class="wx-tb" id="wxQx" aria-label="Close">' + wxIc("x", 20) + '</button></div><div class="wx-hits" id="wxHits" role="listbox"></div></div>');
  _wxEd().appendChild(box); const q = _wxId("wxQ"), all = _wxIndex(); let at = 0, hits = [];
  const done = (f) => { box.remove(); _weFocusDoc(); _weBack(); if (f) f(); }, draw = () => {
    const t = q.value.replace(/\s+/g, " ").trim(), l = t.toLowerCase(), ws = l.split(" ");
    hits = !t ? [] : [{ n: _wxT("Find “{0}” in the document", t), i: "find", f: () => { weFindOpen(false); const e = _wxId("weFindQ"); e.value = t; weFindRun(); } }].concat(all.map((x) => [x, _wxScore(x, l, ws)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 12).map((x) => x[0]), { n: _wxT("Look for “{0}” in the whole app", t), i: "search", f: () => { weClose(); setTimeout(_wxApp, 150, t); } });
    at = hits.length > 2 && at === 0 ? 1 : Math.min(at, hits.length - 1);
    _wxId("wxHits").innerHTML = hits.map((h, i) => '<button type="button" class="wx-row" role="option" data-hit="' + i + '" aria-selected="' + (i === at) + '">' + _wxMark(h, 20) + "<b>" + _weEsc(h.n) + "</b>" + (h.where ? "<small>" + _weEsc(h.where) + "</small>" : "") + "</button>").join("");
  };
  q.addEventListener("input", () => { at = 0; draw(); });
  q.addEventListener("keydown", (e) => { if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); at = (at + (e.key === "ArrowDown" ? 1 : hits.length - 1)) % Math.max(1, hits.length); const k = at; draw(); at = k; box.querySelectorAll("[data-hit]").forEach((b, i) => { b.setAttribute("aria-selected", String(i === k)); if (i === k) b.scrollIntoView({ block: "nearest" }); }); } else if (e.key === "Enter") { e.preventDefault(); if (hits[at]) done(hits[at].f); } else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); done(); } });
  box.addEventListener("click", (e) => { const h = e.target.closest("[data-hit]"); if (h) done(hits[+h.dataset.hit].f); else if (e.target.closest("#wxQx")) done(); });
  q.focus();
}

/* ---------- chosen words, or the whole text, taken to the app's other pages; the document is kept first ---------- */
const _wxSaid = () => { const s = getSelection(), t = s.rangeCount && _weDoc().contains(s.getRangeAt(0).commonAncestorContainer) ? s.toString().trim() : ""; return t || _weDoc().innerText.replace(/\u200b/g, "").trim(); };
function _wxSend(fn, text) { _weBack(); const t = text || _wxSaid(); weClose(); setTimeout(() => window[fn](t), 150); }
function _wxPlain() {
  _weBack(); const t = getSelection().toString(), r = t.trim() && window.NW88 ? NW88.fixSimple(t) : null;
  if (!r || !r.changed || r.text.trim() === t.trim()) return void showToast("Nothing to change");
  _weSnap("plain"); document.execCommand("insertText", false, r.text); _weChanged(); showToast("Changed. Undo puts it back.");
}
function _wxApp(t) { openSearch(); const q = _wxId("searchInput"); q.value = t.slice(0, 80); renderSearch(); }

/* ---------- the bar over chosen words, and the right-click list ---------- */
const _wxMiniOk = () => { try { return localStorage.getItem("mc_we58_mini") !== "0"; } catch (e) { return true; } };
function wxMini(x, y) {
  const b = _wxId("wxMini"); if (!we || !b || _wePhone() || !_wxMiniOk() || we.view === "read") return;
  b.innerHTML = "font,size,grow,shrink,|,b,i,u,color,hl,|,list,num,|,link,paint,cut,copy,ask".split(",").map((t) => (t === "|" ? '<i class="wx-v"></i>' : _wxBtn(t))).join("");
  b.hidden = false; wxPaint(); const r = getSelection().rangeCount ? getSelection().getRangeAt(0).getBoundingClientRect() : { left: x, top: y, bottom: y, width: 0 }, z = _vz(), ed = _wxEd().getBoundingClientRect(), w = b.offsetWidth, h = b.offsetHeight, t = (Math.min(r.top, y) - ed.top) / z - h - 12, m = _wxId("weScroll").getBoundingClientRect();
  b.style.left = Math.max(12, Math.min((x - ed.left) / z - w / 2, ed.width / z - w - 12)) + "px"; b.style.top = (t < (m.top - ed.top) / z + 4 ? (Math.max(r.bottom, y) - ed.top) / z + 14 : t) + "px";
}
function wxMiniOff() { const b = _wxId("wxMini"); if (b && !b.hidden) { b.hidden = true; b.innerHTML = ""; } }
function _wxCtx() {
  const r = WE58.ctxAt || {}, sel = WX.st.words, a = [], t = r.cell && r.cell.closest(".we-tbl"), M = (ids) => ids.split(" ").map(_wxTool);
  if (sel) a.push(...M("cut copy"));
  a.push(...WX_M.paste()[1].map((x, i) => Object.assign(x, { n: i ? "Paste the text only" : "Paste" })));
  if (r.pic) a.push("-", { n: "Describe", i: "person", f: () => we58AltText(r.pic) }, { n: "Caption", i: "cap", f: () => weCaptionOpen() }, { n: "Remove picture", i: "del", f: () => { _weSelectAtom(r.pic); wePicRemove(); } });
  else a.push("-", Object.assign(_wxTool("fontset"), { n: "Font" }), Object.assign(_wxTool("paraset"), { n: "Paragraph" }));
  if (t && !t.classList.contains("we-tbl-locked")) a.push("-", ...(t.dataset.merged ? [] : M("above below left right")), ...WX_M.tdel()[1]);
  if (r.link) a.push("-", { n: "Edit the link", i: "link", k: "+K", f: () => weLink() }, { n: "Open the link", i: "share", f: () => _we58OpenLink() }, { n: "Remove the link", i: "x", f: () => weLinkRemove() }); else if (sel) a.push("-", _wxTool("link"));
  if (sel) a.push("-", { n: "Ask Ramz about these words", i: "star", f: () => _we58AskAbout() });
  return ["Page", a];
}
function _we58CtxOpen(x, y, target) {
  const near = (q) => (target && target.closest ? target.closest(q) : null);
  wxShut(); _weToolState(); WE58.ctxAt = { target: target, cell: near(".we-cell"), pic: near(".we-pic, .we-img"), link: near("a.we-a, #weDoc a[href]"), sel: !!WX.st.words };
  wxMenu("page", { x: x, y: y });
}
function _we58CtxAtCaret() { const r = getSelection().rangeCount ? getSelection().getRangeAt(0).getBoundingClientRect() : null, p = WX.st.p && WX.st.p.getBoundingClientRect(), b = r && (r.top || r.bottom) ? r : p; if (b) _we58CtxOpen(b.left, b.bottom, WX.st.p); }
// a citation was pressed: what can be changed about it
function _we58CiteOpen(e) { _we58CiteAt = e; wxShut(); wxMenu("citation", e); }
function _wxCitation() {
  const e = _we58CiteAt, ids = _we58CiteIds(e).filter((k) => _we58SrcGet(k)), num = WE58_CST[_we58S().style].num, one = ids.length === 1, a = ids.map((k) => ({ n: _we58SrcLine(_we58SrcGet(k)), i: "src", s: "Change", c: 1, f: () => we58SourceEdit(k) }));
  if (one) a.push("-", { n: e.dataset.pg ? _wxT("Change the page ({0})", e.dataset.pg) : "Add a page", i: "pno", c: 1, f: () => _we58CitePage() }, { n: e.dataset.narr === "1" ? (num ? "Number only, as [1]" : "In brackets, as (Smith, 2024)") : num ? "Name the author: Smith [1]" : "Name in the sentence: Smith (2024)", i: "cite", f: () => _we58CiteNarr() });
  return ["Citation", a.concat(["-", { n: "Add another source here", i: "plus", stay: 2, f: () => _we58CiteMore() }, { n: "Take the citation away", i: "del", f: () => _we58CiteDel() }, { n: "Sources", i: "src", c: 1, f: () => we58Sources() }]), "wide"];
}
function we58CiteMenu() { wxMenu("cite", _wePhone() ? null : WX.menuAt || _wxId("wxMore")); }

/* ---------- small things the tools use ---------- */
function _wxAsk() { weAiOpen(); const a = _wxId("weAiAsk"); if (a) setTimeout(() => a.focus(), 60); }
// on a phone: larger words, or in Pages view a nearer page that moves sideways
function wxReadSize(d) { const at = _we58Anchor(); if ((we.view || "print") === "print") we.phoneP = Math.max(1, Math.min(3, Math.round((we.phoneP || 1) * (d > 0 ? 1.25 : 0.8) * 100) / 100)); else we.phoneK = Math.max(0.8, Math.min(1.8, (we.phoneK || 1) + d * 0.1)); _weFit(); _we58AnchorBack(at); }
function wxBack() { weClose(); }
// the strip a phone paints over the page takes the colour that is at the top of the editor, and gives the app's own back when it closes
function _wxStrip() {
  const tag = document.querySelector('meta[name="theme-color"]'), s = WX.strip; if (!tag) return; if (!we || _wxEd().hidden) { if (s) { s.o.disconnect(); WX.strip = null; tag.content = s.was; } return; }
  let e = document.elementFromPoint(innerWidth / 2, 1), c = ""; while (e && !c) { const b = getComputedStyle(e).backgroundColor; if (b !== "transparent" && !/, 0\)$/.test(b)) c = b; e = e.parentElement; } if (!c) return;
  if (!s) { WX.strip = { was: tag.content, o: new MutationObserver(() => { if (WX.strip && tag.content !== WX.strip.c) { WX.strip.was = tag.content; _wxStripSoon(); } }) }; WX.strip.o.observe(tag, { attributes: true }); } WX.strip.c = c; if (tag.content !== c) tag.content = c;
}
function _wxStripSoon() { cancelAnimationFrame(WX.stripR); WX.stripR = requestAnimationFrame(_wxStrip); }
function _wxNet(e) {
  const b = _wxId("wxNet"); if (!b) return; clearTimeout(WX.netT);
  const off = navigator.onLine === false; b.classList.toggle("wx-off", off); b.hidden = !off && !(e && e.type === "online");
  b.innerHTML = off ? wxIc("off", 17) + "<span>Offline</span>" : "<span>Back online</span>"; if (!off) WX.netT = setTimeout(() => (b.hidden = true), 2600);
}
function _we58BackStep() {
  const ed = _wxEd(), m = Array.from(ed.querySelectorAll(".wx-page")).filter((e) => e.style.display !== "none").pop();
  if (WE58Z.ov) return _we58PvClose(), _wxBackToDoc();
  if (m) return _we58ModalClose(m.id);
  if (WX.plus) return WX.stack.length > 1 || (WX.stack.length && !WX.short) ? (WX.stack.pop(), wxPanel()) : wxPlusOff();
  if (!_wxId("wxPop").hidden || _wxId("wxSeek")) return wxShut();
  if (WX.peek) return _wxPeekOff();
  if (!_wxId("weFind").hidden) return weFindClose();
  if (ed.classList.contains("we-focus")) return weFocusExit();
  if (we.view === "read") return weView("back");
  for (const s of [["weAi", weAiClose], ["weGuide", weGuideClose], ["we58NotesPane", we58NotesClose], ["weNav", weNavClose]]) { const e = _wxId(s[0]); if (e && !e.hidden && _wePhone()) return s[1](); }
  weClose();
}

/* ---------- opening ---------- */
function _weShow() {
  const ed = _wxEd(), g = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  ed.hidden = false; document.documentElement.classList.add("we-open"); WX.was = 0; WX.st = { style: "", font: "", size: 12, align: "left", list: "", words: 0 }; WX.tab = "text"; WX.cell = false;
  _wePhoneApply(); _wxBind(); _wxKeptLoad(); wxKept(); we58Rib(g("mc_we58_rib", "full"), true); ed.classList.toggle("we58-touch", g("mc_we58_touch", "0") === "1");
  if (!we.view) { const v = g(_wePhone() ? "mc_we_view_phone" : "mc_we_view2", ""); we.view = v === "print" || v === "web" ? v : _wePhone() ? "web" : "print"; }
  if (we.ruler == null) { const r = g("mc_we_ruler", null); we.ruler = r == null ? false : r === "1"; }
  weReadColor(g("mc_we_page", "white")); _wxId("weNameText").textContent = _wxName(we.name); _weStylesCss();
  _weFindClose(); weAiClose(); weNavClose(); wxReview(false); wxPlusOff(); ed.classList.remove("we-focus", "wx-peek", "wx-rf", "wx-ro"); _weDoc().setAttribute("spellcheck", "true");
  weView(we.view); wxTools(); wxDock(); _weHistoryButtons(); _weSavedLabel(); _weViewport(true); _wxAlso(); _weBind315(); _weTocBarHide(); _weRulerDraw(); _wxNet();
  if (we.data.sources58 || _weDoc().querySelector(".we58-cite")) { _we58S(); _we58CiteRefresh(); }
  _we58ZShow(); _we58A11ySoon(); document.title = (we.name || "Document") + " - Write"; setTimeout(() => we && _weToolState(), 30);
}
function _wxBind() {
  const ed = _wxEd(); if (ed.dataset.wx) return; ed.dataset.wx = "1";
  const sc = _wxId("weScroll"), stop = (e) => { e.preventDefault(); e.stopPropagation(); };
  // pressing a tool never takes the words it works on
  ed.addEventListener("mousedown", (e) => { const t = e.target; if (t.closest("input, textarea, select, #weDoc, .wx-sb, .wx-page, .wx-seek, .we58-file")) return; if (t.closest("button, .wx-pop, .wx-tools, .wx-dk, .wx-plus, .wx-mini, .wx-float, .wx-top, .wx-foot")) e.preventDefault(); });
  ed.addEventListener("click", (e) => {
    const t = e.target.closest("[data-x], [data-t], [data-h], [data-tab], [data-bk], [data-st], .wx-look, #wxMore, #wxAdd, #wxFind2"); if (!t || t.disabled || !ed.contains(t)) return;
    if (WX.heldAt && Date.now() - WX.heldAt < 700) { WX.heldAt = 0; return stop(e); }
    const d = t.dataset;
    if (d.x != null) _wxRun(+d.x); else if (d.st) _wxStep(t); else if (d.h) wxMenu(WX_T[d.h].h, t); else if (d.bk) { if (_wePhone()) { WX.stack.pop(); wxPanel(); } else { const b = WX.menu.back; if (b) { WX.menu = b.back || null; const at = WX.menuAt; WX.menuAt = null; wxMenu(b.name, at, b.arg); } else wxShut(); } }
    else if (t.classList.contains("wx-look")) { we57Design(d.k); wxTools(); wxPanel(); } else if (t.id === "wxMore") wxMenu("more", t); else if (t.id === "wxAdd") WX.plus ? wxPlusOff(WX.keys) : wxPlus(); else if (t.id === "wxFind2") wxSearch(); else if (d.tab) wxTab(d.tab); else wxDo(d.t, t);
  });
  // numbers typed in a menu
  ed.addEventListener("keydown", (e) => {
    const i = e.target.closest("[data-in]"); if (i) { if (e.key === "Enter") { stop(e); _wxTyped(i); if (!WX.rows[+i.dataset.in].stay) wxShut(); } else if (e.key === "ArrowUp" || e.key === "ArrowDown") { e.preventDefault(); _wxStep(i.parentNode.querySelector('[data-st="' + (e.key === "ArrowUp" ? 1 : -1) + '"]')); } return; }
    const box = e.target.closest(".wx-pop, .wx-tabs, .wx-t8, .wx-pb"); if (!box) return; const bs = Array.from(box.querySelectorAll("button:not([disabled]):not([hidden])")).filter((b) => b.offsetParent), at = bs.indexOf(document.activeElement), go = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (go && at >= 0) { e.preventDefault(); const n = bs[(at + go + bs.length) % bs.length]; n.focus(); if (n.dataset.tab && box.classList.contains("wx-tabs")) { wxTab(n.dataset.tab); const k = box.querySelector('[data-tab="' + n.dataset.tab + '"]'); if (k) k.focus(); } }
  });
  ed.addEventListener("focusin", (e) => { if (e.target.matches && e.target.matches("[data-in]")) setTimeout(() => e.target.select(), 0); });
  ed.addEventListener("change", (e) => { const t = e.target; if (!t.matches) return; if (t.matches("[data-in]")) _wxTyped(t); if (t.matches("[data-any]")) { const x = WX.rows[+t.dataset.any]; if (x) { x.f(t.value.slice(1).toUpperCase()); wxShut(); _wxAfter(); } } });
  ed.addEventListener("pointerover", (e) => { const c = e.target.closest(".wx-grid button"); if (c) _wxGrid(c); });
  ed.addEventListener("focusin", (e) => { const c = e.target.closest(".wx-grid button"); if (c) _wxGrid(c); });
  // holding or right-clicking a tool: keep it at the top
  let hold = 0; const keepable = (t) => { const b = t.closest && t.closest("[data-t]"); return b && b.dataset.t !== "view" && WX_T[b.dataset.t] ? b : null; };
  ed.addEventListener("pointerdown", (e) => { clearTimeout(hold); const b = e.pointerType !== "mouse" && keepable(e.target); if (b) hold = setTimeout(() => { WX.heldAt = Date.now(); _wxHold(b.dataset.t, b); }, 520); }, true);
  ["pointerup", "pointercancel", "scroll"].forEach((k) => ed.addEventListener(k, () => clearTimeout(hold), true));
  ed.addEventListener("pointermove", (e) => { if (hold && (Math.abs(e.movementX) > 6 || Math.abs(e.movementY) > 6)) clearTimeout(hold); }, true);
  ed.addEventListener("contextmenu", (e) => { const b = keepable(e.target); if (b) { stop(e); if (!WX.heldAt || Date.now() - WX.heldAt > 900) _wxHold(b.dataset.t, b); } });
  // the phone's panel makes room again on a press on the page or the name, or on typing
  ed.addEventListener("pointerdown", (e) => { const t = e.target; if (WX.plus && t.closest("#weScroll, #wxName")) { WX.back = t.closest("#weDoc") ? 1 : 0; wxPlusOff(); } }, true);
  _weDoc().addEventListener("click", () => { if (!WX.back) return; WX.back = 0; const d = _weDoc(); _weKeep(); d.blur(); d.focus({ preventScroll: true }); _weBack(); });
  ed.addEventListener("beforeinput", (e) => { if (WX.plus && e.target === _weDoc() && /^(insert|delete)/.test(e.inputType || "") && e.isTrusted && !e.defaultPrevented) wxPlusOff(); }, true);
  // the zoom slider
  const z = _wxId("weZoom"), mid = () => { const r = sc.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
  z.addEventListener("input", () => { WE58Z.drag = true; _we58Gesture(_we58FromSl(z.value), mid()); }); z.addEventListener("change", () => { WE58Z.drag = false; if (WE58Z.g) _we58GestureEnd(); else _we58ZShow(); }); z.addEventListener("pointerup", () => (WE58Z.drag = false));
  z.addEventListener("keydown", (e) => { const p = _we58ZPct(), n = { ArrowRight: _we58Step(p, 1), ArrowUp: _we58Step(p, 1), ArrowLeft: _we58Step(p, -1), ArrowDown: _we58Step(p, -1), PageUp: _we58Clamp(p + 50), PageDown: _we58Clamp(p - 50), Home: WE58Z.min, End: WE58Z.max }[e.key]; if (n != null) { e.preventDefault(); we58ZoomTo(n); } });
  ed.addEventListener("wheel", _we58Wheel, { passive: false }); _we58Touch(sc); sc.addEventListener("scroll", () => { if (we) { _wePageNo(); wxMiniOff(); } }, { passive: true });
  ["touchstart", "touchmove", "gesturestart", "gesturechange", "gestureend", "wheel"].forEach((k) => ed.addEventListener(k, _we60Block, { capture: true, passive: false }));
}
function _wxGrid(c) {
  const box = c.parentNode, r = +c.dataset.r, k = +c.dataset.c; box.querySelectorAll("button").forEach((b) => b.classList.toggle("on", +b.dataset.r <= r && +b.dataset.c <= k)); box.nextElementSibling.textContent = r + " × " + k;
}
function _wxTyped(i) { const x = WX.rows[+i.dataset.in], v = parseFloat(String(i.value).replace(",", ".")); if (x && isFinite(v) && String(v) !== String(x.v)) { x.v = Math.max(x.min, Math.min(x.max, v)); i.value = String(x.v); WX.hold = x.stay; try { x.f(x.v); } finally { WX.hold = 0; } _wxAfter(); } }
function _wxStep(b) { const i = b.closest(".wx-in").querySelector("[data-in]"), x = WX.rows[+i.dataset.in], v = parseFloat(String(i.value).replace(",", ".")) || 0; i.value = String(Math.round(Math.max(x.min, Math.min(x.max, v + +b.dataset.st * x.step)) * 100) / 100); _wxTyped(i); }

document.addEventListener("mouseup", (e) => { if (!we || e.button !== 0 || !e.target.closest || !e.target.closest("#weDoc") || WE58.painter) return; setTimeout(() => { const g = getSelection(); if (we && g.rangeCount && !g.isCollapsed && _weDoc().contains(g.anchorNode) && g.toString().replace(/[\u200b\s]/g, "")) wxMini(e.clientX, e.clientY); }, 0); });
document.addEventListener("pointerdown", (e) => {
  if (!we || !e.target.closest) return; const t = e.target;
  if (!t.closest("#wxMini, #wxPop")) wxMiniOff();
  if (!_wxId("wxPop").hidden && !t.closest("#wxPop") && !(WX.menuAt && WX.menuAt.contains && WX.menuAt.contains(t))) wxShut();
  const s = _wxId("wxSeek"); if (s && !t.closest("#wxSeek, #wxFind")) s.remove();
  if (WX.peek && !t.closest("#wxTop, #wxTools, #wxPop, .wx-page")) _wxPeekOff();
}, true);
document.addEventListener("keydown", (e) => {
  if (!_we58Open()) return;
  if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === "KeyQ") { e.preventDefault(); return wxSearch(); }
  if (!/^(Shift|Control|Meta|Alt)$/.test(e.key) && !(e.target.closest && e.target.closest("#wxMini"))) wxMiniOff();
}, true);
window.addEventListener("resize", () => { if (we && !_wxEd().hidden) { _wePhoneApply(); wxShut(); clearTimeout(WX.rz); WX.rz = setTimeout(wxFit, 60); } });
window.addEventListener("online", _wxNet);
window.addEventListener("offline", _wxNet);
["fullscreenchange", "webkitfullscreenchange"].forEach((k) => document.addEventListener(k, () => setTimeout(() => we && (_weFit(), wxPaint()), 60)));
