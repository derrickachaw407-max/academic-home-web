/* ---------- what every full page is made of: titles, white boxes of rows, fields, switches, choices ---------- */
const _wxF = {
  h: (t) => '<h3 class="wx-fh">' + _weEsc(t) + "</h3>",
  box: (...rows) => '<div class="wx-fb">' + rows.flat().filter(Boolean).join("") + "</div>",
  text: (id, n, v, att) => '<label class="wx-fr"><span>' + _weEsc(n) + '</span><input type="text" id="' + id + '" value="' + _weEsc(v == null ? "" : String(v)) + '" autocomplete="off" ' + (att || "") + "></label>",
  num: (id, n, v, unit, o) => { o = o || {}; return '<label class="wx-fr wx-fn"><span>' + _weEsc(n) + '</span><input type="text" inputmode="decimal" id="' + id + '" value="' + _weEsc(v == null ? "" : String(v)) + '" data-min="' + (o.min == null ? 0 : o.min) + '" data-max="' + (o.max == null ? 9999 : o.max) + '" data-by="' + (o.by || 1) + (o.raw == null ? "" : '" data-raw="' + o.raw) + '" autocomplete="off"' + (o.off ? " disabled" : "") + ">" + (unit ? "<small>" + _weEsc(_wxT(/^(in|cm|pt)$/.test(unit) ? unit + "@unit" : unit)) + "</small>" : "") + '<span class="wx-step"><button type="button" data-by="-1" aria-label="Less">−</button><button type="button" data-by="1" aria-label="More">+</button></span></label>'; },
  sw: (id, n, on, att) => '<label class="wx-fr wx-fs"><span>' + _weEsc(n) + '</span><input type="checkbox" role="switch" id="' + id + '"' + (on ? " checked" : "") + " " + (att || "") + "><i></i></label>",
  pick: (id, n, list, v, att) => '<label class="wx-fr wx-fp"><span>' + _weEsc(n) + '</span><select id="' + id + '" ' + (att || "") + ">" + list.map((o) => '<option value="' + _weEsc(o[0]) + '"' + (String(o[0]) === String(v) ? " selected" : "") + ">" + _weEsc(o[1]) + "</option>").join("") + "</select>" + wxIc("dn", 16) + "</label>",
  seg: (k, list, v, n) => '<div class="wx-seg wx-fg" role="group"' + (n ? ' aria-label="' + _weEsc(n) + '"' : "") + ">" + list.map((o) => '<button type="button" data-' + k + '="' + _weEsc(o[0]) + '" aria-pressed="' + (v != null && String(o[0]) === String(v)) + '"' + (o[2] ? ' aria-label="' + _weEsc(o[2]) + '"' : "") + ">" + (o[3] ? wxIc(o[3], 20) : o[1]) + "</button>").join("") + "</div>",
  chips: (k, list, v, n) => '<div class="wx-chips" role="group"' + (n ? ' aria-label="' + _weEsc(n) + '"' : "") + ">" + list.map((o) => '<button type="button" data-' + k + '="' + _weEsc(o[0]) + '" aria-pressed="' + (String(o[0]) === String(v)) + '">' + _weEsc(o[1]) + "</button>").join("") + "</div>",
  // one of a few, kept in a hidden field with this id. o[3] names a picture in place of words
  choice: (id, list, v, n, off) => '<div data-for="' + id + '">' + _wxF.seg("o", list, v, n).replace(/<button /g, off ? "<button disabled " : "<button ") + _wxF.keep(id, v) + "</div>",
  choices: (id, list, v, n) => '<div data-for="' + id + '">' + _wxF.chips("o", list, v, n) + _wxF.keep(id, v) + "</div>",
  keep: (id, v) => '<input type="hidden" id="' + id + '" value="' + _weEsc(v == null ? "" : String(v)) + '">',
  // buttons that each go on and off by themselves: id, name, on, what it shows
  toggles: (list) => '<div class="wx-seg wx-fg wx-tgs" role="group">' + list.map((t) => '<label class="wx-tg"><input type="checkbox" id="' + t[0] + '" aria-label="' + _weEsc(t[1]) + '"' + (t[2] ? " checked" : "") + "><span>" + t[3] + "</span></label>").join("") + "</div>",
  // a font: any name can be typed, and the arrow opens the list
  font: (id, n, v) => { const all = _we58DocFonts(); return '<div class="wx-fr wx-fp"><label for="' + id + '">' + _weEsc(n) + '</label><input type="text" id="' + id + '" value="' + _weEsc(v || "") + '" maxlength="60" autocomplete="off" spellcheck="false"><span class="wx-ov">' + wxIc("dn", 16) + '<select aria-label="' + _weEsc(_wxT(n)) + '"><option value=""></option>' + all.concat(WE58_FONTS.filter((f) => !all.includes(f))).map((f) => "<option>" + _weEsc(f) + "</option>").join("") + "</select></span></div>"; },
  // a colour: automatic, the usual ones, or any other from the device's own colour page
  color: (id, v, none) => { v = String(v || "").toUpperCase(); const list = [["", none || "Automatic"]].concat(WE_COLORS.map((c) => [c[0].slice(1).toUpperCase(), c[1]])), own = v && !list.some((c) => c[0] === v); return '<div class="wx-fb" data-for="' + id + '">' + _wxF.swatches("o", list, v).replace(/<\/div>$/, '<label class="wx-sw wx-any" data-own="1" title="More colours" aria-pressed="' + own + '" style="--sw:' + (own ? "#" + v : "transparent") + '">' + wxIc("plus", 20) + '<input type="color" aria-label="More colours" value="#' + (v || "1F4E79") + '"></label></div>') + _wxF.keep(id, v) + "</div>"; },
  // words that may run over more than one line
  long: (id, n, v, max) => '<label class="wx-fr wx-fu"><span>' + _weEsc(n) + '</span><textarea id="' + id + '" rows="1" maxlength="' + (max || 400) + '" autocomplete="off">' + _weEsc(v == null ? "" : String(v)) + "</textarea></label>",
  // a row to press. o: i picture, s small words under, end words at its end, go an arrow, lv how far in
  row: (n, att, o) => { o = o || {}; return '<button type="button" class="wx-rw" ' + att + (o.lv ? ' style="--in:' + o.lv + '"' : "") + ">" + (o.i ? wxIc(o.i, 21) : "") + "<span" + (o.mine ? _wxNo : "") + "><b>" + _weEsc(n) + "</b>" + (o.s ? "<small>" + _weEsc(o.s) + "</small>" : "") + "</span>" + (o.end != null ? "<em>" + _weEsc(o.end) + "</em>" : "") + (o.tick ? '<i class="wx-tk">' + wxIc("tick", 20) + "</i>" : "") + (o.go ? '<i class="wx-nx">' + wxIc("chev", 17) + "</i>" : "") + "</button>"; },
  line: (n, v, id, att) => '<div class="wx-fr"><span>' + _weEsc(n) + "</span><b" + (att || "") + (id ? ' id="' + id + '"' : "") + ">" + _weEsc(v == null ? "" : String(v)) + "</b></div>",
  none: (t) => '<p class="wx-no">' + _weEsc(t) + "</p>",
  swatches: (k, list, v) => '<div class="wx-sws">' + list.map((c) => '<button type="button" class="wx-sw' + (c[0] ? "" : " wx-none") + '" data-' + k + '="' + c[0] + '" aria-label="' + _weEsc(c[1]) + '" title="' + _weEsc(c[1]) + '" aria-pressed="' + (String(v || "") === c[0]) + '" style="--sw:' + (c[0] ? "#" + c[0] : "transparent") + '"></button>').join("") + "</div>",
};
const _wxVal = (id) => { const e = _wxId(id); return !e ? null : e.type === "checkbox" ? e.checked : e.value; };
const _wxNumV = (id, d) => { const e = _wxId(id), v = e ? parseFloat(String(e.value).replace(",", ".")) : NaN; return isFinite(v) ? Math.max(Number(e.dataset.min), Math.min(Number(e.dataset.max), v)) : d; };
// a length in points from a field in cm, inches or points: as it was to the last digit where the field wasn't touched
const _wxPt = (id, k) => { const e = _wxId(id); return e && e.dataset.raw != null && e.value === e.defaultValue ? Number(e.dataset.raw) : Math.round(_wxNumV(id, 0) * (k || 1) * 10) / 10; };
// a choice made for the person: the field and what is lit
function _wxSet(id, v) { const e = _wxId(id), g = e.closest("[data-for]"); e.value = v; g.querySelectorAll("[data-o]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.o === v))); const own = g.querySelector("[data-own]"); if (own) { const on = !!v && !g.querySelector('[data-o="' + v + '"]'); own.setAttribute("aria-pressed", String(on)); own.style.setProperty("--sw", on ? "#" + v : "transparent"); } }
const _wxTell = (e) => { e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); };
const _wxIn = (e, sel) => (e.target.closest ? e.target.closest("#wordEd .wx-page " + sel) : null);
// what every page does the same way: the - and + beside a number, one of a few, a colour, a font from the list
document.addEventListener("click", (e) => {
  const b = _wxIn(e, ".wx-fn button[data-by]"), c = b ? null : _wxIn(e, "[data-for] button[data-o]"); if (c && c.closest("[data-for]")) { const id = c.closest("[data-for]").dataset.for; _wxSet(id, c.dataset.o); _wxTell(_wxId(id)); return; } if (!b) return; e.preventDefault();
  const i = b.closest(".wx-fn").querySelector("input"); if (i.disabled) return; const v = parseFloat(String(i.value).replace(",", ".")) || 0, n = Math.round((v + Number(b.dataset.by) * Number(i.dataset.by)) * 100) / 100; i.value = String(Math.max(Number(i.dataset.min), Math.min(Number(i.dataset.max), n))); _wxTell(i);
});
document.addEventListener("input", (e) => { const c = _wxIn(e, ".wx-any input"), t = _wxIn(e, ".wx-fu textarea"); if (t) _wxGrowAll(t.parentNode); if (c && c.closest("[data-for]")) { const id = c.closest("[data-for]").dataset.for; _wxSet(id, c.value.slice(1).toUpperCase()); _wxTell(_wxId(id)); } });
document.addEventListener("change", (e) => { const n = _wxIn(e, ".wx-fn input"), s = _wxIn(e, ".wx-ov select"); if (n) { const v = parseFloat(String(n.value).replace(",", ".")), to = isFinite(v) ? Math.max(Number(n.dataset.min), Math.min(Number(n.dataset.max), v)) : n.defaultValue; if (String(to) !== n.value && v !== to) { n.value = String(to); n.dispatchEvent(new Event("input", { bubbles: true })); } } if (s && s.value) { const i = s.closest(".wx-fr").querySelector("input"); i.value = s.value; s.value = ""; _wxTell(i); } }, true);
function _wxGrowAll(root) { root.querySelectorAll(".wx-fu textarea").forEach((t) => { t.style.height = "auto"; t.style.height = Math.min(240, t.scrollHeight) + "px"; }); }

/* ---------- a full page over the editor: a title, a body, a Close and one button that does it ---------- */
function _we58Modal(id, title, body, ok, okName) {
  let page = _wxId(id);
  if (!page) {
    page = document.createElement("div"); page.id = id; page.className = "wx-page";
    page.innerHTML = '<div class="wx-pgi" role="dialog" aria-modal="true" aria-labelledby="' + id + 'T"><div class="wx-pgh"><button type="button" class="wx-rb wx-pgx" aria-label="Close">' + wxIc("x") + '</button><h2 id="' + id + 'T"></h2><button type="button" class="wx-bt wx-go we58-ok"></button></div><div class="wx-pgb"></div></div>';
    page.querySelector(".wx-pgx").addEventListener("click", () => _we58ModalClose(id));
    page.addEventListener("keydown", (e) => { if (e.key === "Escape") { e.stopPropagation(); _we58ModalClose(id); } if (e.key === "Enter" && page.dataset.ok && !/^(TEXTAREA|BUTTON|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); page.querySelector(".we58-ok").click(); } });
  }
  _wxId("wordEd").appendChild(page); _weKeep(); const soft = _wxSoft(); page.dataset.soft = soft ? "1" : ""; if (soft && document.activeElement === _weDoc()) _weDoc().blur();
  page.querySelector("h2").textContent = title; const box = page.querySelector(".wx-pgb"), go = page.querySelector(".we58-ok"); page.onclick = page.oninput = page.onchange = box.oninput = box.onchange = null; box.innerHTML = body(); page.dataset.ok = ok ? "1" : ""; go.hidden = !ok; go.disabled = false; go.textContent = okName || "Done"; go.onclick = ok ? () => { if (ok(page) !== false) _we58ModalClose(id); } : null;
  page.style.display = "flex"; _wxStripSoon(); box.scrollTop = 0; _wxGrowAll(box); const first = soft ? null : box.querySelector('input:not([type="hidden"]):not(:disabled), textarea') || (ok ? go : page.querySelector(".wx-pgx")); if (first) setTimeout(() => { first.focus({ preventScroll: true }); if (first.select && first.type === "text") first.select(); }, 30); return page;
}
function _we58ModalClose(id) { const e = _wxId(id); if (e) e.style.display = "none"; _wxStripSoon(); if (!e || !e.dataset.soft) _wxBackToDoc(); }
