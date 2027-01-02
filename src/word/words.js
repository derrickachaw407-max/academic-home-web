/* ---------- the editor in the app's other languages: its own words come in one small file for the chosen language ----------
   The lists are in words/*.txt. The app's translator (p-x95) shows them; people's own words carry translate="no". */
const WX_SAYS = { now: "", wait: null };
const _wxLang = () => (window.x95 ? x95.lang() : "en");
const _wxMap = () => (window.AH95W || {})[_wxLang()] || {};
/* a sentence with {0}, {1} filled in; "word@meaning" is the same English word with another meaning */
function _wxT(s) { const a = arguments; return (_wxMap()[s] || s.replace(/@\w+$/, "")).replace(/\{(\d)\}/g, (x, i) => (a[+i + 1] == null ? x : a[+i + 1])); }
// days and hours the way the chosen language writes them
const _wxLoc = () => { const l = _wxLang(), n = navigator.language || ""; return l === "ar" ? "ar-u-nu-latn" : l !== "en" ? l : /^en/i.test(n) ? n : "en-GB"; };
const _wxTime = (ms, o) => { try { return new Date(ms).toLocaleString(_wxLoc(), o); } catch (e) { return ""; } };
// a document's name as its writer gave it; one not named yet says so in the chosen language
const _wxName = (n) => { const m = /^Untitled document(.*)$/.exec(n || "Untitled document"); return m ? _wxT("Untitled document") + m[1] : n; };
/* a line of a ready-made document in the chosen language; a number in front stays ("1.2 Research Objectives") */
const _wxTplSay = (s) => { const m = /^(\d[\d.]* )?(.*)$/.exec(s || ""); return (m[1] || "") + (m[2] ? _wxT(m[2]) : ""); };
// a new document in Arabic runs from right to left
const _wxRtl = () => _wxLang() === "ar";
const _wxNo = ' translate="no"';
/* words drawn before the list came are drawn again */
function _wxRetell(root) {
  if (!root) return; const m = _wxMap(), keep = "[contenteditable],[translate=no],textarea,script,style,math", known = (t) => t.replace(/\s+/g, " ").trim().split(/\.\s+|:\s+|,\s+|;\s+/).some((p) => { p = p.replace(/\.$/, ""); let n = 0; return m[p] || m[p + "."] || m[p.replace(/\d[\d,.]*\d|\d/g, () => "{" + n++ + "}")]; });
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), all = []; while (w.nextNode()) if (/[A-Za-z]/.test(w.currentNode.nodeValue) && !w.currentNode.parentNode.closest(keep)) all.push(w.currentNode);
  all.forEach((n) => { if (m[n.nodeValue.replace(/\s+/g, " ").trim()] || known(n.nodeValue)) n.replaceWith(n.cloneNode()); });
  root.querySelectorAll("[aria-label],[placeholder],[title]").forEach((e) => { if (!e.parentNode.closest(keep)) ["aria-label", "placeholder", "title"].forEach((k) => { const v = e.getAttribute(k); if (v) { e.removeAttribute(k); e.setAttribute(k, v); } }); });
}
function _wxWordsLoad() {
  const l = _wxLang(), f = WXL_FILES[l]; if (!f || WX_SAYS.now === l) return Promise.resolve();
  return (WX_SAYS.wait = new Promise((done) => {
    const put = () => { const m = (window.AH95W || {})[l], x = (window.AH95X || {})[l]; if (m && x) { for (const k in x) if (!m[k]) m[k] = x[k]; WX_SAYS.now = l; _wxRetell(document.getElementById("wordEd")); _wxRetell(document.getElementById("wxStart")); if (we) { _wxId("weNameText").textContent = _wxName(we.name); WX.was = 0; _wePhoneApply(); } } done(); };
    if ((window.AH95X || {})[l]) return put();
    const s = document.createElement("script"); s.onload = put; s.onerror = done; s.src = "/" + f; document.head.appendChild(s); setTimeout(done, 4000);
  }));
}
window.addEventListener("x95lang", () => { WX_SAYS.now = ""; _wxWordsLoad().then(() => { if (typeof _wxStartDraw === "function") _wxStartDraw(); }); });
/* words the editor puts in a document follow the chosen language too: labels of captions, the heading over a list, "Page 3 of 9" */
// what stands over a list of references, in every language of the app, so that a list is known whoever wrote it
const WX_HEADS = ["references", "reference list", "works cited", "bibliography", "referencias", "lista de referencias", "obras citadas", "bibliografía", "références", "liste de références", "ouvrages cités", "bibliographie", "referências", "lista de referências", "bibliografia", "referências bibliográficas", "referencias bibliográficas", "références bibliographiques", "المراجع", "قائمة المراجع", "المصادر والمراجع", "الأعمال المستشهد بها", "参考文献", "参考文献列表", "参考书目", "引用作品", "संदर्भ", "संदर्भ सूची", "ग्रंथसूची", "उद्धृत कृतियाँ"];
// "Table" or "Figure" as this document already says it, or else as the chosen language does
function _wxLabel(kind) { const own = _wxT(kind).replace(/\s+/g, "_"), has = (l) => !!we && !!_weDoc().querySelector('.we-seq[data-seq="' + l + '"]'); return has(own) || !has(kind) ? own : kind; }
