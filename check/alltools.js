/* Check files: presses every tool and every row of every menu, each from the same start, and tells which ones fail. */
window.allTools = async function () {
  end(); type("Weekly study groups help first-year students.\nThey meet on Mondays."); await wait(400);
  const bad = [], did = [], still = [], look = () => document.getElementById("wordEd").outerHTML + [].map.call(document.querySelectorAll(".modal-backdrop, #toast, .toast"), (m) => m.style.display + m.className + m.textContent.length).join("|") + SAVES.length + (we ? we.view + JSON.stringify(we.setup || we.page || "") + (we.undo || []).length : "");
  const skip = /^(close|new|open|print|down|human|aid)$/, doc = document.getElementById("weDoc"), base = doc.innerHTML;
  const again = async () => {
    if (!we) { weNew(); await wait(400); }
    try { wxShut(); wxPlusOff(); } catch (e) { bad.push("shut: " + e.message); }
    key("Escape"); document.querySelectorAll(".modal-backdrop").forEach((m) => { m.style.display = "none"; });
    for (const f of [weAiClose, weGuideClose, weNavClose, _weFindClose]) try { f(true); } catch (e) { bad.push("closing: " + e.message); }
    if (we.view === "read" || we.view === "focus") weView("print");
    doc.innerHTML = base; doc.focus(); words("study groups"); _weKeep(); _weToolState();
  };
  let cell = false;
  const go = async (name, f) => {
    await again(); if (cell) { weTableInsert(3, 3); await wait(30); const c = doc.querySelector("td .we-p, th .we-p") || doc.querySelector("td"); (c.closest("[contenteditable]") || doc).focus(); caret(c, 0); _weKeep(); _weToolState(); }
    const n = ERRS.length, was = look();
    try { const r = f(); if (r && r.catch) r.catch((e) => bad.push(name + " later: " + e.message)); } catch (e) { bad.push(name + ": " + e.message); }
    await wait(40); if (ERRS.length > n) bad.push(name + " after: " + ERRS.slice(n).join(" ; ")); did.push(name); if (look() === was) still.push(name);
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
  cell = true; for (const id of WX_ROWS.table.match(/[a-z]+/g)) { const t = WX_T[id]; if (t.f) await go("in a table: " + id, () => t.f()); if (t.m) for (let i = 0, n = WX_M[t.m]()[1].length; i < n; i++) if (WX_M[t.m]()[1][i].f) await go("in a table: " + id + "/" + i, () => WX_M[t.m]()[1][i].f()); }
  say(still.length + " showed no change: " + still.join(", "));
  say(did.length + " run, " + bad.length + " fail"); bad.slice(0, 50).forEach((b) => say(b.slice(0, 180)));
};
