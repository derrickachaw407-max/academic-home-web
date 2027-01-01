/* Check files: presses every tool and every row of every menu, each from the same start, and tells which ones fail. */
window.allTools = async function () {
  end(); type("Weekly study groups help first-year students.\nThey meet on Mondays."); await wait(400);
  const bad = [], did = [], skip = /^(close|new|open|print|down|human|aid)$/, doc = document.getElementById("weDoc"), base = doc.innerHTML;
  const again = async () => {
    if (!we) { weNew(); await wait(400); }
    try { wxShut(); wxPlusOff(); } catch (e) { bad.push("shut: " + e.message); }
    key("Escape"); document.querySelectorAll(".modal-backdrop").forEach((m) => { m.style.display = "none"; });
    for (const f of [weAiClose, weGuideClose, weNavClose, _weFindClose]) try { f(true); } catch (e) { bad.push("closing: " + e.message); }
    if (we.view === "read" || we.view === "focus") weView("print");
    doc.innerHTML = base; doc.focus(); words("study groups"); _weKeep(); _weToolState();
  };
  const go = async (name, f) => {
    await again(); const n = ERRS.length;
    try { const r = f(); if (r && r.catch) r.catch((e) => bad.push(name + " later: " + e.message)); } catch (e) { bad.push(name + ": " + e.message); }
    await wait(40); if (ERRS.length > n) bad.push(name + " after: " + ERRS.slice(n).join(" ; ")); did.push(name);
  };
  for (const id of Object.keys(WX_T)) {
    if (skip.test(id)) continue; const t = WX_T[id];
    if (t.f) await go(id, () => t.f());
    if (!t.m) continue;
    let rows = []; await go(id + " menu", () => { rows = WX_M[t.m]()[1]; });
    for (let i = 0; i < rows.length; i++) {
      const x = rows[i], nm = id + "/" + (x.n || i);
      if (x.f) await go(nm, () => WX_M[t.m]()[1][i].f());
      if (x.sw) await go(nm + " swatch", () => WX_M[t.m]()[1][i].sw[1][2]());
    }
  }
  say(did.length + " run, " + bad.length + " fail"); bad.slice(0, 50).forEach((b) => say(b.slice(0, 180)));
};
