/* ---------- Ramz beside the page: what to do with the chosen words, what to write, and what came back ---------- */
const WXA = { ask: "", t: 0 };
const WXA_RE = ["improve", "paraphrase", "simpler", "shorter", "longer", "formal", "friendly", "academic", "confident", "plain", "bullets", "prose"];
const WXA_MORE = ["continue", "summarize", "explain"];
// words as they will stand: what a marked change takes out is left out
function _wxStands(r) {
  const box = document.createElement("div"), all = document.createRange(); if (!r) all.selectNodeContents(_weDoc()); box.append((r || all).cloneContents()); const out = box.querySelectorAll(".we-out");
  if (!out.length) return (r ? r.toString() : _weDoc().innerText || "").replace(/\u200b/g, "").trim(); out.forEach((e) => e.remove()); const ps = box.querySelectorAll(".we-p"); return (ps.length ? Array.from(ps, (p) => p.textContent).join("\n\n") : box.textContent).replace(/\u200b/g, "").trim();
}
/* words as Word counts them: a Chinese or Japanese sign is one, and so is each run of other letters */
const _wxWordsOf = (t) => String(t).match(/[\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff60]|[^\s\u3000-\u30ff\u3400-\u9fff\uf900-\ufaff\uff01-\uff60]+/g) || [];
const _wxWordsIn = (t) => _wxWordsOf(t).length;
const _wxPts = () => { try { const n = _schPoints().all; return n + (n === 1 ? " point" : " points"); } catch (e) { return ""; } };
function weAiOpen() {
  if (!we) return; weGuideClose(true); wxReview(false); _wxCover(); _wxId("weAi").hidden = false; _wxEd().classList.add("we-ai-open"); _wxId("weAiPts").textContent = _wxPts();
  _weAiSource(); if (!(we.ai && we.ai.busy)) _weAiShow("start"); setTimeout(_weFit, 0);
}
function weAiClose() { const e = _wxId("weAi"); if (!e || e.hidden) return; e.hidden = true; _wxEd().classList.remove("we-ai-open"); setTimeout(_weFit, 0); }
function _weAiShow(now) { [["start", "weAiStart"], ["busy", "weAiBusy"], ["result", "weAiResult"], ["proof", "weProof"]].forEach((x) => (_wxId(x[1]).hidden = x[0] !== now)); if (now === "start") _wxRamzStart(); _wxId("weAi").querySelector(".wx-sb").scrollTop = 0; }
// the words Ramz works on: those chosen, or the paragraph with the cursor
function _weAiSource() {
  const s = getSelection(), d = _weDoc(), in1 = (r) => r && d.contains(r.commonAncestorContainer), r = (s.rangeCount && in1(s.getRangeAt(0)) && s.getRangeAt(0)) || (in1(_weKeptSel) && _weKeptSel) || null, src = (we.aiSrc = { range: r ? r.cloneRange() : null, text: "", paras: [] }), p = r && _weParaOf(r.startContainer);
  if (r && !r.collapsed) { src.text = _wxStands(r); src.paras = Array.from(((p && p.parentNode) || d).querySelectorAll(":scope > .we-p:not(.we-lockp)")).filter((e) => r.intersectsNode(e)); } else if (p) src.paras = [p]; return src;
}
// on a phone a side page covers the page: the keyboard goes down and the place in the text is kept
/* a screen keyboard, or the chance of one: a phone, or a tablet where nobody types on keys of their own. A page or pane that opens there takes
   the keyboard away, and one that closes doesn't bring it back: a tap on the words does. */
const _wxSoft = () => _wePhone() || (matchMedia("(pointer: coarse)").matches && (WX.soft || !(document.activeElement === _weDoc() && !_wxEd().classList.contains("we-kb"))));
const _wxBackToDoc = () => { if (!_wxSoft()) _weFocusDoc(); };
function _wxCover() { _weKeep(); if (_wxSoft() && document.activeElement && document.activeElement !== document.body) document.activeElement.blur(); }
function _wxRamzStart() {
  const s = we.aiSrc || _weAiSource(), box = _wxId("weAiStart"), F = _wxF, p = s.paras[0], para = p ? _wxStands((() => { const r = document.createRange(); r.selectNodeContents(p); return r; })()) : "", t = s.text || para, n = _wxWordsIn(t), cut = t.length > 190 ? t.slice(0, 110).replace(/\s+\S*$/, "") + " … " + t.slice(-60).replace(/^\S*\s+/, "") : t, old = _wxId("weAiAsk"); if (old) WXA.ask = old.value;
  const chips = (list) => '<div class="wx-chips">' + list.map((k) => '<button type="button" data-ai="' + k + '">' + _weEsc(WE_AI_NAMES[k]) + "</button>").join("") + "</div>", tile = (k) => '<button type="button" data-tool="' + k + '">' + wxIc(WX_T[k].i, 22) + "<b>" + WX_T[k].n + "</b></button>";
  const write = F.h("Ask Ramz to write") + '<div class="wx-fb"><div class="wx-ask"><textarea id="weAiAsk" rows="3" aria-label="Ask Ramz to write" placeholder="For example: an introduction on how malaria spreads, for first-year nurses" onkeydown="_weAiKey(event)">' + _weEsc(WXA.ask) + "</textarea></div>" + F.sw("we71Cite", "Cite real sources", _we71CiteOn()) + '</div><div class="wx-two2"><button type="button" class="wx-bt wx-go" data-ai="write">Write</button><button type="button" class="wx-bt" data-ai="outline">' + _weEsc(WE_AI_NAMES.outline) + "</button></div>";
  const work = !t ? "" : '<div class="wx-quote"><p translate="no">' + _weEsc(cut) + "</p><small>" + _wxT(s.text ? "Chosen words" : "This paragraph") + ", " + n.toLocaleString() + "</small></div>" + (s.text ? '<div class="wx-tl3">' + ["plain", "human", "aid"].map(tile).join("") + "</div>" : "") +
    F.h("Rewrite") + chips(WXA_RE) + F.h("Check") + F.box(F.row("Proofread", 'data-do="proof"', { i: "proof", go: 1 }), F.row(WE_AI_NAMES.fix, 'data-ai="fix"', { i: "spell", go: 1 }), !s.text && F.row("AI detector", 'data-tool="aid"', { i: "aid", go: 1 }), !s.text && F.row("Humanizer", 'data-tool="human"', { i: "hum", go: 1 })) + F.h("More") + chips(WXA_MORE).replace(/<\/div>$/, '<button type="button" data-t="translate" aria-haspopup="menu">Translate</button></div>');
  box.innerHTML = (s.text ? work + write : write + work) + '<p class="wx-price">1 point each time</p>'; _wxId("we71Cite").onchange = (e) => _we71CiteSet(e.target.checked);
}
function _wxRamzPress(e) {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.ai) return void weAiRun(d.ai); if (d.tool) { _weBack(); return void WX_T[d.tool].f(); } if (d.do === "proof") return void weProofread(); if (d.do === "close") return weAiClose();
}
const _wxStay = (e) => { if (e.target.closest("button")) e.preventDefault(); };
function _weAiTextFor(act) {
  const s = we.aiSrc || _weAiSource(), all = _wxStands(); if (act === "summarize") return s.text || all;
  if (act === "continue") { if (!s.range) return all.slice(-6000); const r = document.createRange(); r.setStart(_weDoc(), 0); r.setEnd(s.range.endContainer, s.range.endOffset); return _wxStands(r).slice(-6000) || all.slice(-6000); }
  return s.text || s.paras.map((p) => { const r = document.createRange(); r.selectNodeContents(p); return _wxStands(r); }).join("\n\n").trim();
}
async function weAiRun(act, lang) {
  if (!we || (we.ai && we.ai.busy)) return; const ask0 = _wxId("weAiAsk"); if (ask0) WXA.ask = ask0.value; if (_wxId("weAi").hidden) weAiOpen(); else _weAiSource(); const b = { action: act, title: we.name }, mine = act === "write" || act === "outline";
  if (mine) { b.ask = WXA.ask.trim(); if (!b.ask) { showToast(act === "outline" ? "Type what the document is about first" : "Type what Ramz should write first"); const a = _wxId("weAiAsk"); if (a) { a.scrollIntoView({ block: "center" }); a.focus(); } return; } b.text = _wxStands().slice(0, 4000); }
  else { b.text = _weAiTextFor(act); if (!b.text) return void showToast("Put the cursor in a paragraph with words, or choose some words"); }
  if (act === "translate") b.lang = lang || "French"; if (act === "write" && _we71CiteOn()) b.cite = true; we.ai = { busy: true, action: act, extra: lang || null, body: b }; _weMenusClose();
  const say = { write: "Ramz is writing", continue: "Ramz is writing on", summarize: "Ramz is summarizing", outline: "Ramz is outlining", translate: "Ramz is translating", explain: "Ramz is explaining", fix: "Ramz is checking the spelling and grammar" }[act] || "Ramz is rewriting"; _wxRamzBusy(b.cite ? null : say); _weAiShow("busy");
  let o = null, bad = null; try { const r = await authFetch("/api/word/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }, 12e4); o = await r.json().catch(() => ({})); if (!r.ok) bad = o.error || "Ramz couldn’t do that. Please try again."; } catch (e) { bad = (e && e.message) || "No connection. Try again when you’re online."; }
  clearInterval(WXA.t); if (!we || !we.ai) return; we.ai.busy = false; if (bad) { _weAiShow("start"); return void showToast(bad, 6000); } try { _noteRemyMessageSpent(); } catch (e) {} _wxId("weAiPts").textContent = _wxPts();
  we.ai.text = String(o.text || ""); _we71Got(o); const swap = !mine && !WXA_MORE.includes(act) && !!we.aiSrc && !!(we.aiSrc.text || we.aiSrc.paras.length);
  _wxId("weAiResult").innerHTML = "<h3>" + (act === "write" ? "Ramz wrote" : _weEsc(WE_AI_NAMES[act])) + (act === "translate" ? ": " + _weEsc(_wxT(b.lang)) : "") + '</h3><div class="wx-wrote" translate="no" id="weAiOut" tabindex="0" aria-label="What Ramz wrote">' + _weAiBlocks(we.ai.text).map((x) => { const t = x.kind === "h1" ? "h3" : x.kind === "h2" || x.kind === "h3" ? "h4" : "p"; return "<" + t + ' class="we-ao we-ao-' + x.kind + '">' + (x.kind === "bullet" ? "• " : x.kind === "number" ? x.n + ". " : "") + _we71Html(x.text) + "</" + t + ">"; }).join("") + _we71After() + "</div>" +
    '<div class="wx-foot2">' + (swap ? '<button type="button" class="wx-bt wx-go" id="weAiReplace" onclick="weAiInsert(true)">Replace</button>' : "") + '<button type="button" class="wx-bt' + (swap ? "" : " wx-go") + '" id="weAiInsert" onclick="weAiInsert(false)">' + (swap ? "Insert below" : "Insert") + '</button><button type="button" class="wx-bt" onclick="weAiCopy()" aria-label="Copy">' + wxIc("copy", 20) + '</button><button type="button" class="wx-bt" onclick="weAiAgain()" aria-label="Try again">' + wxIc("redo", 20) + '</button><button type="button" class="wx-bt" onclick="weAiBack()" aria-label="Back">' + wxIc("back", 20) + "</button></div>";
  _weAiShow("result"); _wxId(swap ? "weAiReplace" : "weAiInsert").focus({ preventScroll: true });
}
// while Ramz works: the shape of a page, and what is being done. No words given: looking for papers, writing, checking
function _wxRamzBusy(say) {
  clearInterval(WXA.t); const t = _wxId("weAiBusyText"), at = Date.now(), tell = () => { const s = (Date.now() - at) / 1000; t.textContent = say || (s < 7 ? "Ramz is finding papers on this" : s < 32 ? "Ramz is writing from the papers" : "Ramz is checking every sentence against its paper"); }; tell(); if (!say) WXA.t = setInterval(() => { if (!we || !we.ai || !we.ai.busy) return clearInterval(WXA.t); tell(); }, 1000);
}
function weAiCopy() { if (!we || !we.ai) return; const t = _we71Plain().replace(/^#+\s+/gm, ""); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(() => showToast("Copied."), () => showToast("Couldn’t copy here.")); }
function weAiAgain() { if (we && we.ai) weAiRun(we.ai.action, we.ai.extra); }
function weAiBack() { _weAiSource(); _weAiShow("start"); }
function _weAiKey(e) { if (e.key === "Enter" && !e.shiftKey && !e.isComposing && !_wePhone()) { e.preventDefault(); weAiRun("write"); } }

/* ---------- proofreading: each mistake on its own card ---------- */
async function weProofread() {
  if (!we) return; const t = _wpText(); if (_wxWordsIn(t) < 4) return void showToast("Write a few sentences first"); weAiOpen(); _wxRamzBusy("Ramz is reading every sentence"); _weAiShow("busy"); let o = null, bad = null;
  try { const r = await authFetch("/api/word/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "proofread", text: t }) }, 12e4); o = await r.json().catch(() => ({})); if (!r.ok) bad = o.error || "That didn’t work. Please try again."; } catch (e) { bad = "No connection. Try again when you’re online."; }
  if (!we) return; if (bad) { _weAiShow("start"); return void showToast(bad, 6000); } try { _refreshMe(); } catch (e) {} const all = (o.issues || []).map((x) => Object.assign({}, x));
  try { _pf62Local(t).forEach((x) => { const w = _pf62Widen(t, x); if (!w) return; const a = t.indexOf(w.from), b = a + w.from.length; if (!all.some((y) => { const n = t.indexOf(y.from); return n >= 0 && a < n + y.from.length && n < b; })) all.push(w); }); } catch (e) {}
  WPR.issues = all; WPR.done = {}; WPR.summary = o.summary || ""; WPR.tone = o.tone || []; _wpPaint();
}
function _wpPaint() {
  const t = _weDoc().innerText.replace(/\u00a0/g, " "); WPR.issues.forEach((x, i) => { if (!WPR.done[i] && !t.includes(x.from)) WPR.done[i] = "gone"; }); const open = WPR.issues.map((x, i) => ({ x, i })).filter((o) => !WPR.done[o.i]), n = open.length;
  _wxId("weProof").innerHTML = "<h3>" + (WPR.issues.length ? (n ? n + (n === 1 ? " thing to fix" : " things to fix") : "All fixed") : "Nothing to fix") + "</h3>" + (WPR.summary ? '<p class="wx-sum">' + _weEsc(WPR.summary) + "</p>" : "") + _pf62Chips(open.map((o) => o.x), "weProof") + '<div class="pf62-list">' + open.map((o) => _pf62Card(t, o.x, o.i, "weProof")).join("") + "</div>" + _pf62Tone(WPR.tone, null) + '<div class="wx-foot2"><button type="button" class="wx-bt" onclick="weAiBack()">Done</button></div>'; if (_wxId("weProof").hidden) _weAiShow("proof");
}
const weProofAccept = (i) => weProofFix(i), weProofDismiss = (i) => weProofSkip(i), weProofAll = () => weProofFixAll();

/* ---------- manual research: statements from real papers, each put in with its citation ---------- */
const WXG_STY = [["apa", "APA 7"], ["harvard", "Harvard"], ["mla", "MLA 9"], ["chicago", "Chicago"], ["vancouver", "Vancouver"], ["ieee", "IEEE"]];
const _wxFreeOne = () => { try { return _fp62Free(); } catch (e) { return false; } };
const _wxAskScholar = () => _schAsk("The rest of this research work", "On Free, Ramz gives the plan and the statements for one part of a research work. More statements, and the other parts, come with Scholar.", "The rest is written with Scholar");
const _wxResearchOk = () => (typeof _schResearchOk === "function" ? _schResearchOk() : typeof _schOk !== "function" || _schOk());
function weGuideOpen(back) {
  if (!we) return; weAiClose(); wxReview(false); const g = _wg(); _wxId("weGuide").hidden = false; _wxEd().classList.add("we-ai-open"); _wxId("wgBack").hidden = true; _wxCover();
  _wgShow(back && g.items.length ? "list" : g.view === "busy" ? "start" : g.items.length && g.view === "list" ? "list" : g.subs.length && g.view === "outline" ? "outline" : "start"); setTimeout(_weFit, 0);
}
function _wgShow(now) {
  const g = _wg(); if (!g) return; const t = _wxId("wgTopic"); if (t && t.value.trim()) g.topic = t.value.trim().slice(0, 300); g.view = now; ["start", "busy", "outline", "list"].forEach((k) => (_wxId("wg" + k[0].toUpperCase() + k.slice(1)).hidden = k !== now));
  if (now === "start") _wxGuideStart(); if (now === "outline") _wgPaintOutline(); if (now === "list") _wgPaintList(); _wxId("wgPts").textContent = _wxPts(); _weStoreSoon();
}
function weGuideClose(quiet) { const e = _wxId("weGuide"); if (!e || e.hidden) return; e.hidden = true; _wxEd().classList.remove("we-ai-open"); if (!quiet) { const g = we && we.guide, b = _wxId("wgBack"); b.hidden = !(g && g.items.length); if (!b.hidden) b.textContent = _wxT("Statements: {0} of {1}", g.items.filter((t) => t.added).length, g.items.length); } setTimeout(_weFit, 0); }
// what is being written, its design and its field: asked once and kept for the next time
const WXG_KIND = ["Essay", "Research proposal", "Whole project or thesis", "Chapter One (introduction)", "Literature review", "Methodology", "Results", "Discussion", "Conclusion and recommendations", "Abstract", "Systematic review", "Case study", "Lab or experiment report", "Policy brief", "Journal article", "Concept note"];
const WXG_DES = ["", "Descriptive survey", "Cross-sectional survey", "Correlational", "Experimental", "Quasi-experimental", "Longitudinal", "Case-control", "Cohort", "Phenomenology", "Case study", "Grounded theory", "Ethnography", "Narrative", "Exploratory descriptive (qualitative)", "Mixed methods (convergent)", "Mixed methods (explanatory sequential)", "Mixed methods (exploratory sequential)", "Systematic review or meta-analysis", "Action research", "Secondary data analysis", "Desk review"];
const _wxGuideKept = () => { try { return JSON.parse(localStorage.getItem("ah90_wg") || "{}") || {}; } catch (e) { return {}; } };
function _wxGuideKeep(e) { if (!/^x90Wg/.test(e.target.id)) return; try { localStorage.setItem("ah90_wg", JSON.stringify({ kind: _wxVal("x90WgKind") || "essay", design: _wxVal("x90WgDesign") || "", field: (_wxVal("x90WgField") || "").trim().slice(0, 80) })); } catch (er) {} }
function _wgAsked(q) { const g = _wg(), v = _wxGuideKept(); if (g.style === "vancouver" && g.marks) q.cite_marks = g.marks; if (g.style === "other" && g.other) q.cite_other = g.other; if (g.kinds && g.kinds.length) q.kinds = g.kinds; if (g.lang) q.language = g.lang; if (q.kind) { q.kind = v.kind || q.kind; if (v.design) q.design = v.design; if (v.field) q.field = v.field; } return q; }
// the topic, which also names a document that has no name yet
function _wgTopic() { const g = _wg(), t = _wxId("wgTopic"), r = _wxId("wgRecent"); if (t && t.value.trim()) g.topic = t.value.trim().slice(0, 300); if (r) g.recent = r.checked; if (g.topic && /^Untitled document/i.test(we.name || "")) { weRename(g.topic); _we58Title(); } return g.topic; }
function _wxGuideStart() {
  const g = _wg(), F = _wxF, v = _wxGuideKept(), ok = _wxResearchOk(), other = g.other && g.other.name, gate = typeof _a81ResearchWords === "function" ? _a81ResearchWords() : "Manual research writing is part of Scholar. Free accounts get 2 research writings a month, and this month’s are used. Scholar gives you more research.", b = (k, n, p, go) => '<button type="button" class="wx-bt' + (go ? " wx-go" : "") + '" data-wg="' + k + '"' + (ok ? "" : " disabled") + "><span>" + n + "</span><small>" + p + "</small></button>";
  _wxId("wgStart").innerHTML = (ok ? "" : '<div class="wx-gate"><p>' + _weEsc(gate) + '</p><button type="button" class="wx-bt wx-go" data-wg="scholar">See Scholar</button></div>') + F.h("Topic") + '<div class="wx-fb"><div class="wx-ask"><textarea id="wgTopic" rows="2" maxlength="300" aria-label="Topic" placeholder="For example: the effect of sleep on memory in university students" onkeydown="_wgKey(event)">' + _weEsc(g.topic || _wgTitleGuess()) + "</textarea></div>" + F.sw("wgRecent", "Papers from the last 10 years only", g.recent !== false) + "</div>" +
    '<div class="wx-gr"></div>' + F.box(F.pick("x90WgKind", "Writing", WXG_KIND.map((k) => [k.toLowerCase(), k]), v.kind || "essay"), F.pick("x90WgDesign", "Research design", WXG_DES.map((k) => [k, k || "Not sure yet"]), v.design || ""), F.text("x90WgField", "Your field", v.field || "", 'maxlength="80" placeholder="Nursing, education, law"')) +
    F.h("Citation style") + '<div class="wx-chips" role="radiogroup" aria-label="Citation style">' + WXG_STY.concat(other ? [["other", g.other.name]] : []).map((s) => '<button type="button" role="radio" aria-checked="' + (g.style === s[0]) + '" aria-pressed="' + (g.style === s[0]) + '" data-sty="' + s[0] + '">' + _weEsc(s[1]) + "</button>").join("") + '</div><div class="wx-two2 wx-two3">' + b("go", "Suggest statements", "5 points", true) + b("plan", "Plan the subtopics first", "1 point") + "</div>";
}
function _wgStyle(k) { const g = _wg(); if (!g) return; g.style = k === "other" && !(g.other && g.other.name) ? "apa" : k; document.querySelectorAll("#wgStart [data-sty]").forEach((b) => ["aria-checked", "aria-pressed"].forEach((a) => b.setAttribute(a, String(b.dataset.sty === g.style)))); _weStoreSoon(); }
function _wxGuidePress(e) {
  const b = e.target.closest("button"); if (!b || b.disabled) return; const d = b.dataset, i = Number(d.i);
  if (d.sty) return _wgStyle(d.sty);
  const f = { go: () => weGuideStatements(), plan: () => weGuideOutline(), scholar: () => { weClose(); switchTab("pricing"); }, sub: () => weGuidePickSub(i), heads: () => weGuideAddHeadings(), back: () => _wgShow("start"), subs: () => _wgShow("outline"), refs: () => weGuideRefsAll(), more: () => weGuideMore(), kind: () => weGuideKind(d.k), view: () => weGuideView(d.k), pick: () => weGuidePick(i), add: () => weGuideAdd(i), edit: () => weGuideEdit(i), save: () => weGuideEditSave(i), cancel: () => weGuideEditCancel(), ref: () => weGuideRef(i), chosen: () => weGuideAddChosen(), clear: () => weGuidePickClear() }[d.wg]; if (f) f();
}
function _wgPaintOutline() {
  const g = _wg(); _wxId("wgOutline").innerHTML = "<h3" + _wxNo + ">" + _weEsc(g.topic) + '</h3><div class="wx-fb">' + g.subs.map((s, i) => '<button type="button" class="wx-rw" data-wg="sub" data-i="' + i + '"><em class="wx-no1">' + (i + 1) + "</em><span translate=\"no\"><b>" + _weEsc(s.title) + "</b>" + (s.why ? "<small>" + _weEsc(s.why) + "</small>" : "") + "</span>" + (s.added ? "<em>In your page</em>" : "") + '<i class="wx-nx">' + wxIc("chev", 17) + "</i></button>").join("") + '</div><div class="wx-foot2"><button type="button" class="wx-bt" data-wg="heads">Add every heading</button><button type="button" class="wx-bt" data-wg="back">Back</button></div>';
}
function _wxPaperLine(t) { const r = t.ref || {}, p = _safeUrl(r.pdf || ""), u = _safeUrl(r.url || ""), a = (h, n) => (h ? '<a href="' + h + '" target="_blank" rel="noopener">' + n + "</a>" : ""); return '<div class="wx-pap"><b translate="no">' + _weEsc(r.title || t.cite) + "</b><small><span" + _wxNo + ">" + _weEsc(t.cite) + "</span>" + a(p, "PDF") + a(u !== p ? u : "", "Paper") + "</small></div>"; }
function _wxStmt(g, t, i, solo) {
  const ed = g.editing === t.id && !t.added, pick = !!(g.pick && g.pick[t.id]), clash = _wgClash(t), q = Array.isArray(t.quote) ? t.quote.filter(Boolean) : [], b = (k, n, c) => '<button type="button" class="wx-bt' + (c || "") + '" data-wg="' + k + '" data-i="' + i + '">' + n + "</button>";
  return '<article class="wx-st' + (pick ? " wx-pk" : "") + (t.added ? " wx-has" : "") + '" id="' + t.id + '"><header><small>' + _weEsc([WG_KINDS[t.kind] || "Finding", t.edited && "Edited", t.unchecked && "Not double-checked"].filter(Boolean).map((x) => _wxT(x)).join(", ")) + "</small>" + (t.added ? "<small>" + wxIc("tick", 17) + "In your page</small>" : clash ? "" : '<button type="button" class="wx-ck" role="checkbox" aria-checked="' + pick + '" aria-label="Choose" data-wg="pick" data-i="' + i + '">' + wxIc("tick", 16) + "</button>") + "</header>" +
    (ed ? '<textarea id="wg12Edit" rows="5" maxlength="600" aria-label="Statement">' + _weEsc(t.paraphrase || t.text) + '</textarea><div class="wx-sta">' + b("save", "Save", " wx-go") + b("cancel", "Cancel") + "</div>" : "<p" + _wxNo + ">" + _weEsc(t.paraphrase || t.text) + "</p>") + (q.length ? "<blockquote><small>From the paper</small>" + q.map((x) => "<p" + _wxNo + ">“" + _weEsc(x) + "”</p>").join("") + "</blockquote>" : "") + (solo ? "" : _wxPaperLine(t)) +
    (ed ? "" : t.added ? (g.refs[_wgRefId(t)] && g.refs[_wgRefId(t)].added ? "" : '<div class="wx-sta">' + b("ref", "Add its reference") + "</div>") : clash ? '<p class="wx-clash">Its citation matches one in your page <b translate="no">' + _weEsc(clash) + "</b></p>" : '<div class="wx-sta">' + b("add", "Add to my page", " wx-go we-guide-add") + b("edit", "Edit") + "</div>") + "</article>";
}
function _wgPaintList() {
  const g = _wg(), F = _wxF, box = _wxId("wgList"), count = {}; g.pick = g.pick || {}; g.items.forEach((t) => (count[t.kind] = (count[t.kind] || 0) + 1)); const kinds = Object.keys(WG_KINDS).filter((k) => count[k]), picked = Object.keys(g.pick).filter((k) => g.pick[k]).length, refs = _wgRefsPending().length, inn = g.items.filter((t) => t.added).length, show = _wg12Shown(g), top = box.parentNode.scrollTop;
  const seg = (k, n, on) => '<button type="button" data-wg="view" data-k="' + k + '" aria-pressed="' + on + '">' + n + "</button>", chip = (k, n, c, on) => '<button type="button" data-wg="kind" data-k="' + k + '" aria-pressed="' + on + '">' + n + " <em>" + c + "</em></button>"; let body = "";
  if (g.show === "p") { const all = new Map(); show.forEach((x) => { const k = _wgRefId(x[0]); if (!all.has(k)) all.set(k, []); all.get(k).push(x); }); all.forEach((l) => (body += '<section class="wx-papc">' + _wxPaperLine(l[0][0]) + l.map((x) => _wxStmt(g, x[0], x[1], true)).join("") + "</section>")); } else body = show.map((x) => _wxStmt(g, x[0], x[1], false)).join("");
  box.innerHTML = "<h3" + _wxNo + ">" + _weEsc(g.sub || g.topic) + '</h3><p class="wx-sum">' + _wxT("{0} of {1} in your page", inn, g.items.length) + (g.styleName ? ", " + _weEsc(g.styleName) : "") + '</p><div class="wx-seg wx-fg" role="group" aria-label="Show">' + seg("s", "Statements", g.show !== "p") + seg("p", "Papers", g.show === "p") + "</div>" + (kinds.length > 1 ? '<div class="wx-chips" role="group" aria-label="Kind">' + chip("", "All", g.items.length, !g.kindOn) + kinds.map((k) => chip(k, WG_KINDS[k], count[k], g.kindOn === k)).join("") + "</div>" : "") +
    (g.short ? '<p class="wx-sum">' + _wxT("{0} of {1}. The papers found support no more.", g.short.got, g.short.asked) + "</p>" : "") + '<div class="wx-sts">' + body + "</div>" + (g.note ? '<p class="wx-sum">' + _weEsc(g.note) + "</p>" : "") + (_wxFreeOne() ? '<p class="wx-sum">On Free, Ramz gives the statements for one part. Scholar gives more, and the other parts.</p>' : "") + '<p class="wx-sum">Each statement comes from its paper’s abstract: open the PDF to check it before you rely on it.</p>' +
    '<div class="wx-foot2">' + (picked ? '<button type="button" class="wx-bt wx-go" data-wg="chosen">Add chosen <em>' + picked + '</em></button><button type="button" class="wx-bt" data-wg="clear">Clear</button>' : (refs ? '<button type="button" class="wx-bt wx-go" data-wg="refs">' + (refs === 1 ? "Add the reference" : _wxT("Add the {0} references", refs)) + "</button>" : "") + '<button type="button" class="wx-bt" data-wg="more">Another batch</button>' + (g.subs.length ? '<button type="button" class="wx-bt" data-wg="subs">Subtopics</button>' : "") + '<button type="button" class="wx-bt" data-wg="back">Change topic</button>') + "</div>";
  box.parentNode.scrollTop = top; const ta = _wxId("wg12Edit"); if (ta) { ta.focus({ preventScroll: true }); ta.setSelectionRange(ta.value.length, ta.value.length); }
}
// a statement goes into the page with its citation, and its paper into the references
function _wxStmtIn(t) {
  const g = _wg(), d = _weDoc(), words = _wgSentence(t); _weBack(); const s = getSelection(), r = s.rangeCount && d.contains(s.getRangeAt(0).commonAncestorContainer) ? s.getRangeAt(0) : null; let p = r ? _weParaOf(r.startContainer) : null; if (p && (p.dataset.ref || /title|heading/i.test(p.dataset.style || ""))) p = null;
  if (p) { r.collapse(false); s.removeAllRanges(); s.addRange(r); const was = _wgTextBefore(r); document.execCommand("insertText", false, (_weHasWords(p) && was && !/\s$/.test(was) ? " " : "") + words); }
  else { const n = document.createElement("p"), refs = _wgHasRefs() ? _wgRefsSection() : null, last = d.lastElementChild; n.className = "we-p"; n.dataset.style = we.data.default; n.textContent = words; _wxDirs([n], false); if (refs) d.insertBefore(n, refs.head); else if (last && last.classList.contains("we-p") && !_weHasWords(last)) d.insertBefore(n, last); else d.appendChild(n); _weCaretAt(n, false); }
  _weKeep(); t.added = true; if (t.ref) { const id = _wgRefId(t); g.used[id] = { key: t.cite, group: t.ref.group || _wgGroupOf(t.cite), doi: t.ref.doi || null, url: t.ref.url || null }; if (!(g.refs[id] && g.refs[id].added)) _wgPlaceRef(t); }
}
function _wxGuideDone() { _weNormalize(); _weRenumber(); _weChanged(); _wePagSoon(); if (!_wxId("weGuide").hidden) _wxCover(); _wgPaintList(); _weStoreSoon(); }
function weGuideAdd(i) { const t = _wg().items[i]; if (!t || t.added) return; if (_wgClash(t)) { showToast("Its citation matches one already in your page. Pick another statement.", 6000); return _wgPaintList(); } _weSnap("paste"); _wxStmtIn(t); _wxGuideDone(); }
function weGuideAddChosen() { const g = _wg(), l = g.items.filter((t) => g.pick && g.pick[t.id] && !t.added); if (!l.length) return; _weSnap("paste"); l.forEach((t) => { if (!_wgClash(t)) _wxStmtIn(t); }); g.pick = {}; _wxGuideDone(); }
function weGuideRef(i) { const t = _wg().items[i]; if (!t || !t.ref) return; _weSnap("paste"); _wgPlaceRef(t); _wxGuideDone(); }
function weGuideRefsAll() { const l = _wgRefsPending(); if (!l.length) return; _weSnap("paste"); l.forEach(_wgPlaceRef); _wxGuideDone(); }
function weGuidePickSub(i) { const g = _wg(), s = g.subs[i]; if (!s) return; if (_wxFreeOne()) { if (g.freeSub && g.freeSub !== s.title) return _wxAskScholar(); g.freeSub = s.title; } if (!s.added) { _wgInsertHeading(s.title); s.added = true; } g.sub = s.title; g.items = []; g.exclude = []; weGuideStatements(true); }
async function weGuideMore() {
  const g = _wg(); if (_wxFreeOne() && g.items.length) return _wxAskScholar(); const r = await _wgCall("/api/guide/statements", _wgAsked({ topic: g.topic, subtopic: g.sub || "", style: g.style, recent_years: g.recent ? 10 : 0, exclude: g.exclude.slice(-200), known: _wgKnown() }), "Finding more papers"); if (!r) return;
  const n = g.items.length; g.note = r.source_note || g.note || ""; g.kindOn = ""; _wg12Take(g, r); _wgShow("list"); const at = _wxId((g.items[n] || {}).id || ""); if (at) at.scrollIntoView({ behavior: "smooth", block: "start" });
}
function weGuidePick(i) { const g = _wg(), t = g && g.items[i]; if (!t || t.added) return; g.pick = g.pick || {}; g.pick[t.id] = !g.pick[t.id]; _wgPaintList(); const b = document.querySelector("#" + CSS.escape(t.id) + " .wx-ck"); if (b) b.focus({ preventScroll: true }); }
