// node src/word/build.js : joins the Word editor's sources into p-word.<hash>.js and .css and points index.html, the app and sw.js at them
const fs = require("fs"), path = require("path"), crypto = require("crypto"), dir = __dirname, root = path.join(dir, "..", "..");
const read = (f) => fs.readFileSync(path.join(dir, f), "utf8");
// the markup file: one part after each <!--# name --> line; {{icon size}} is a picture from icons.js
const markup = (t) => "_partFill(Object.fromEntries(Object.entries(" + JSON.stringify(Object.fromEntries(t.split(/<!--# (\w+) -->\n/).slice(1).reduce((a, x, i, all) => (i % 2 ? a : a.concat([[x, all[i + 1].trim()]])), []))) + ").map(([k, v]) => [k, v.replace(/\\{\\{(\\w+)(?: (\\d+))?\\}\\}/g, (m, n, s) => wxIc(n, Number(s) || 22))])));\n";
const join = (kind) => JSON.parse(read("parts.json"))[kind].map((f) => (f.endsWith(".html") ? markup(read(f)) : read(f))).join("\n");
module.exports = { join };
if (require.main === module) console.log("js", join("js").length, "css", join("css").length);
