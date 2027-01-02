// node src/word/build.js : checks the Word editor's sources and writes its words for each language
const fs = require("fs"), path = require("path"), crypto = require("crypto"), dir = __dirname, root = path.join(dir, "..", "..");
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
// the markup file: one part after each <!--# name --> line; {{icon size}} is a picture from icons.js
const markup = (t) => "_partFill(Object.fromEntries(Object.entries(" + JSON.stringify(Object.fromEntries(t.split(/<!--# (\w+) -->\n/).slice(1).reduce((a, x, i, all) => (i % 2 ? a : a.concat([[x, all[i + 1].trim()]])), []))) + ").map(([k, v]) => [k, v.replace(/\\{\\{(\\w+)(?: (\\d+))?\\}\\}/g, (m, n, s) => wxIc(n, Number(s) || 22))])));\n";
const join = (kind) => JSON.parse(read("parts.json"))[kind].map((f) => (f.endsWith(".html") ? markup(read(f)) : read(f))).join("\n");
/* the editor's words, one small file for each language: p-word-<language>.<hash>.js, named in wordfiles.js */
const LANGS = ["es", "fr", "pt", "ar", "zh", "hi"];
function words() {
  const list = {}, bad = []; LANGS.forEach((l) => (list[l] = {}));
  fs.readdirSync(path.join(dir, "words")).filter((f) => /\.txt$/.test(f)).sort().forEach((f) => read("words/" + f).split("\n").forEach((line) => {
    if (!line || line[0] === "#") return; const p = line.split("|"); if (p.length !== 7) return bad.push(f + ": " + line);
    if (list.es[p[0]]) bad.push("twice: " + p[0]);
    const holes = (t) => (t.match(/\{\w+\}/g) || []).filter((h) => h !== "{dev}").sort().join(); p.slice(1).forEach((t) => { if (!t.trim() || holes(t) !== holes(p[0])) bad.push("holes: " + p[0] + " / " + t); });
    (/\{dev\}/.test(p[0]) ? ["computer", "phone", "tablet", "device"].map((d) => p[0].replace("{dev}", d)) : [p[0]]).forEach((k) => LANGS.forEach((l, i) => (list[l][k] = p[i + 1])));
  }));
  if (bad.length) throw new Error(bad.join("\n"));
  const files = {}; fs.readdirSync(root).filter((f) => /^p-word-\w\w\.[0-9a-f]{10}\.js$/.test(f)).forEach((f) => (files[f] = 1)); const now = {};
  LANGS.forEach((l) => { const t = "(window.AH95X=window.AH95X||{})." + l + "=" + JSON.stringify(list[l]) + ";\n", f = "p-word-" + l + "." + crypto.createHash("sha256").update(t).digest("hex").slice(0, 10) + ".js"; now[l] = f; delete files[f]; fs.writeFileSync(path.join(root, f), t); });
  Object.keys(files).forEach((f) => fs.unlinkSync(path.join(root, f))); fs.writeFileSync(path.join(dir, "wordfiles.js"), "const WXL_FILES = " + JSON.stringify(now) + ";\n"); return Object.keys(list.es).length;
}
/* the release: the sources made small and named after their contents, and the app, the page and the offline copy pointed at them.
   node src/word/build.js release  (needs terser; TERSER=<its folder> when it isn't installed beside this) */
const sha = (t) => crypto.createHash("sha256").update(t).digest("hex").slice(0, 10), site = (f) => path.join(root, f);
const small = (t) => t.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => (/[{};,]$/.test(l) ? l : l + " ")).join("").replace(/\s*([{};])\s*/g, "$1").replace(/;}/g, "}") + "\n";
// what the app itself held for the old editor and start page: [what stands there, what comes in its place]
const cut = (from, to, put) => (t) => { const a = t.indexOf(from), b = t.indexOf(to, a); return a < 0 || b < 0 ? null : t.slice(0, a) + put + t.slice(b); };
const swap = (from, to) => (t) => (t.split(from).length === 2 ? t.replace(from, () => to) : null);
const HUB = 'function w57Hub(){const e=document.querySelector("#screen-word-editor .mini-list"),t=_partCall("word","w57Hub",this,arguments);return _part("word").catch(function(){e&&!document.getElementById("wxStart")&&(e.innerHTML=\'<button type="button" class="btn btn-secondary btn-block" onclick="w57Hub()">Try again</button>\')}),t}';
const EDITS = [
  ["the old pages' way back", swap("weCountBackdrop:weCountClose,weFileBackdrop:weFileClose,weHfBackdrop:weHfClose,weCapBackdrop:weCaptionClose,", ""), "weCountBackdrop"],
  ["their closing buttons", (t) => { const n = t.replace(/function (we(?:Caption|Count|File|Hf|Link)Close)\(\)\{return _part(?:Idle|Call)\("word","\1"(?:,null)?,this,arguments\)\}/g, ""); return n === t ? null : n; }, '"weHfClose"'],
  ["the names that load the part", swap("weCaptionClose,weCountClose,weDragOver,weDropped,weFileChosen,weFileClose,weHfClose,weLinkClose,weNew,", "w57Hub,weDragOver,weDropped,weFileChosen,weNew,"), "weLinkClose"],
  ["the count of kept documents", swap('W57={MAX:8,BYTES:83886080,pick:""}', 'W57={pick:""}'), "W57={MAX"],
  ["the old list of them", cut("function _w57Prune(){", "function w57Open(", HUB), "_w57Prune"],
  ["taking one away", cut("function w57Remove(", "_weSessionId=function(){", ""), "w57Remove"],
  ["the old list's place", swap("#w57Docs, ", ""), "#w57Docs"],
];
async function release() {
  words(); const { minify } = require(process.env.TERSER || "terser");
  const js = (await minify(join("js"), { ecma: 2020, compress: { passes: 2, toplevel: false }, mangle: { toplevel: false }, format: { comments: false } })).code + "\n", css = small(join("css"));
  let html = fs.readFileSync(site("index.html"), "utf8"), sw = fs.readFileSync(site("sw.js"), "utf8"); const was = html.match(/app-[\d.]+\.[0-9a-f]{10}\.js/)[0]; let app = fs.readFileSync(site(was), "utf8");
  EDITS.forEach(([what, edit, gone]) => { const t = edit(app); if (t != null) app = t; if (app.includes(gone)) throw new Error("the app has changed: " + what); });
  const part = app.match(/word:\{js:"([^"]+)",css:"([^"]+)",kb:\d+\}/), now = ["p-word." + sha(js) + ".js", "p-word." + sha(css) + ".css"]; if (!part) throw new Error("no Word part in the app");
  app = app.replace(part[0], 'word:{js:"' + now[0] + '",css:"' + now[1] + '",kb:' + Math.round((require("zlib").gzipSync(js).length + require("zlib").gzipSync(css).length) / 1024) + "}");
  const name = was.replace(/[0-9a-f]{10}(?=\.js$)/, sha(app)), turn = (from, to) => { html = html.split(from).join(to); sw = sw.split(from).join(to); };
  [part[1], part[2], was].forEach((f) => fs.existsSync(site(f)) && fs.unlinkSync(site(f))); fs.writeFileSync(site(now[0]), js); fs.writeFileSync(site(now[1]), css); fs.writeFileSync(site(name), app);
  turn(was, name); turn(part[1], now[0]); turn(part[2], now[1]);
  sw = sw.replace(new RegExp('("/' + now[1].replace(/\./g, "\\.") + '": )\\d+'), "$1" + Buffer.byteLength(css)); const langs = fs.readdirSync(root).filter((f) => /^p-word-\w\w\.[0-9a-f]{10}\.js$/.test(f)).sort();
  sw = sw.replace(/, "\/p-word-\w\w\.[0-9a-f]{10}\.js"/g, "").replace('"/' + now[0] + '"', () => ['"/' + now[0] + '"'].concat(langs.map((f) => '"/' + f + '"')).join(", "));
  fs.writeFileSync(site("index.html"), html); fs.writeFileSync(site("sw.js"), sw); return [now[0], js.length, now[1], css.length, name];
}
module.exports = { join, words };
if (require.main === module) { if (process.argv[2] === "release") release().then((l) => console.log(...l)); else console.log("words", words(), "js", join("js").length, "css", join("css").length); }
