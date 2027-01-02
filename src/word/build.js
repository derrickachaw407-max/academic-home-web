// node src/word/build.js : joins the Word editor's sources into p-word.<hash>.js and .css and points index.html, the app and sw.js at them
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
module.exports = { join, words };
if (require.main === module) console.log("words", words(), "js", join("js").length, "css", join("css").length);
