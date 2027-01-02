/* ---------- the start page: carry on with a document, open one, ask Ramz, or begin a new one. It is drawn into the app's own Write page ---------- */
const WXST = { n: 0, rt: 0 };
const _wxStartOn = () => { const e = document.getElementById("wxStart"); return !!e && e.offsetParent !== null; };
function _wxStartMake() {
  const list = document.querySelector("#screen-word-editor .mini-list"); if (!list || document.getElementById("wxStart")) return; const me = ((typeof currentUser === "object" && currentUser && currentUser.name) || "").split(" ")[0], h = new Date().getHours();
  list.innerHTML = '<div class="wx-start" id="wxStart"><p class="wx-shi"><span>' + (h < 12 ? "Good morning" : h < 18 ? "Good afternoon" : "Good evening") + (me ? ",</span> <span translate=\"no\">" + _weEsc(me) : "") + '</span></p><p class="wx-sum" id="weOpenStatus" role="status" aria-live="polite" hidden></p><div class="wx-sac"><button type="button" class="wx-bt" id="weRow-open" data-do="browse">' + wxIc("open", 20) + '<span>Open a Word file</span></button><button type="button" class="wx-bt" id="weRamz" data-do="ramz">' + wxIc("star", 20) + '<span>Ask Ramz</span></button></div><div class="wx-ons" id="wxOns"><div class="wx-sk"><i></i></div></div><h2 class="wx-fh">New document</h2>' + _wxTplGrid() + '<div id="wxStDocs" hidden><h2 class="wx-fh">Your documents</h2><div class="wx-ds" id="wxKeptL"></div></div></div>';
  const box = _wxId("wxStart"); box.onclick = _wxStartPress; _wxSeeAll(box.querySelector(".wx-tps"));
}
function _wxStartPress(e) {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset; if (d.tpl != null) return weNew(d.tpl); if (d.open) return w57Open(d.open); if (d.pin) return _wxDocPin(d.pin); if (d.bin) return _wxDocBin(d.bin); if (d.do === "browse") return _wxId("weFileInput").click(); if (d.do === "ramz") rzBridge("write");
}
// the newest documents stand on cards, as many as fit side by side; the rest are listed under the new ones
function _wxStartCard(e) {
  const id = _weEsc(e.id), name = _weEsc(_wxName(e.name));
  return '<div class="wx-on"><button type="button" class="wx-om" data-open="' + id + '"><span class="wx-dp" aria-hidden="true"><span data-small="d:' + id + '"></span></span><span class="wx-dt"><b translate="no"' + (name.length > 30 ? ' class="wx-ln"' : "") + ">" + name + "</b><small>" + _weEsc(_wxDayAt(e.at)) + "</small>" + (e.words ? "<small>" + _wxNWords(e.words) + "</small>" : "") + (e.dirty || !e.savedAt ? "<small>Not saved yet</small>" : "") + '<em class="wx-bt wx-go">Carry on</em></span></button><button type="button" class="wx-dl" data-bin="' + id + '" aria-label="' + _wxT("Remove") + ": " + name + '">' + wxIc("del", 20) + "</button></div>";
}
function _wxStartDraw() {
  const box = _wxId("wxStart"); if (!box || !WXF.list) return; const w = box.clientWidth; if (!w) return; const pins = _wxPins(), all = WXF.list.slice().sort((a, b) => (b.at || 0) - (a.at || 0)), n = Math.min(all.length, w < 600 ? 1 : w < 900 ? 2 : 3), top = all.slice(0, n), more = all.slice(n).sort((a, b) => pins.includes(b.id) - pins.includes(a.id)), ons = _wxId("wxOns"), kept = _wxId("wxKeptL");
  WXST.n = w; ons.hidden = !n; ons.className = "wx-ons" + (n === 1 ? " wx-one" : ""); ons.innerHTML = top.map(_wxStartCard).join(""); _wxId("wxStDocs").hidden = !more.length; kept.innerHTML = more.map((e) => _wxDocCard(e, pins, "")).join(""); _wxSeeAll(box);
}
window.addEventListener("resize", () => { clearTimeout(WXST.rt); WXST.rt = setTimeout(() => { if (_wxStartOn() && _wxId("wxStart").clientWidth !== WXST.n) _wxStartDraw(); }, 200); });
// the app asks for this list whenever the Write page shows or a document is removed; one left empty is let go
w57Hub = function () {
  _wxStartMake(); return _w57All().then((all) => { const now = _weSessionId(); all.forEach((e) => { if (!e.dirty && !e.savedAt && e.id !== now) _w57Delete(e.id); }); WXF.list = all.filter((e) => e.dirty || e.savedAt); _wxStartDraw(); });
};
_wxWordsLoad().then(() => { _wxStartMake(); w57Hub(); });
