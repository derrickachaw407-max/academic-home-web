// Ramz's letters (Version 3), read as text with no browser: the Atkinson files are there and fetched the right way, every place where Ramz
// speaks names them (buttons and boxes too, which the app's language rules name on their own), and only work that is handed in keeps
// Times New Roman. The test pages' "letters" scene checks the same in a browser: which faces loaded and which letters each word is drawn in.
// Arabic uses "Ramz Ar" (Noto Sans Arabic), Hindi "Ramz Hi" (Noto Sans Devanagari), Chinese the phone's own letters after Atkinson.
const fs = require('fs'), path = require('path');
const DIR = process.env.DIR || path.resolve(__dirname, '../..');
let fails = 0; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };
const one = (re) => { const f = fs.readdirSync(DIR).filter((n) => re.test(n)); return f.length === 1 ? f[0] : null; };
const css = fs.readFileSync(path.join(DIR, one(/^p-rzc\.[0-9a-f]{10}\.css$/)), 'utf8');
const html = fs.readFileSync(path.join(DIR, 'index.html'), 'utf8'), sw = fs.readFileSync(path.join(DIR, 'sw.js'), 'utf8');
const faces = [...css.matchAll(/@font-face\s*\{[^}]*font-family:\s*"(Ramz[^"]*)"[^}]*url\("\/?(fonts\/[^"]+)"\)/g)].map((m) => ({ fam: m[1], file: m[2] }));
for (const fam of ['Ramz', 'Ramz Ar', 'Ramz Hi', 'Ramz Wait']) ok(faces.some((f) => f.fam === fam), 'a face for "' + fam + '"');
for (const f of faces) ok(fs.existsSync(path.join(DIR, f.file)), f.fam + ': ' + f.file + ' is in the app');
const latin = (faces.find((f) => f.fam === 'Ramz' && /atkinson-latin\.[0-9a-f]{10}/.test(f.file)) || {}).file;
ok(!!latin && html.includes('<link rel="preload" href="' + latin + '" as="font" type="font/woff2" crossorigin>'), 'the Latin file is preloaded in index.html');
ok(!!latin && sw.split('const FILES')[0].includes('"/' + latin + '"') && sw.split('const FILES')[1].includes('"/' + latin + '"'), 'the Latin file is kept for offline use (SHELL and FILES)');
for (const lic of ['atkinson-OFL.txt', 'noto-sans-arabic-OFL.txt', 'noto-sans-devanagari-OFL.txt']) ok(fs.existsSync(path.join(DIR, 'fonts', lic)), 'licence ' + lic);
// the space only in the Latin file, so a page fetches only the files its letters need
const ranges = [...css.matchAll(/@font-face\s*\{[^}]*font-family:\s*"(Ramz(?: Ar| Hi)?)"[^}]*unicode-range:\s*([^;}]+)/g)];
ok(ranges.filter((m) => /U\+20(?![0-9A-F])|U\+20-/.test(m[2])).every((m) => m[1] === 'Ramz'), 'the space stands in the Latin files alone');
const PLACES = ['#screen-ai', '#x93Full', '#rzPanel', '#aiMorePop', '#studySession', '#examBackdrop', '#examSession', '#aiToolsBackdrop', '#aiIdeasBackdrop', '#chatsBackdrop', '#memoryBackdrop', '#quizzesBackdrop', '#quizSetupBackdrop'];
const words = css.match(/:is\(#screen-ai, #x93Full, #x93Find, #rzPanel[^{]*\{[^}]*--sans: var\(--rz-font\)[^}]*\}/);
ok(!!words && PLACES.every((p) => words[0].includes(p)), 'every place where Ramz speaks takes Ramz\'s letters');
const btn = css.match(/:is\(#screen-ai,[^{]*\) :is\(button, input, textarea, select\):not\(\.rzc-ta\):not\(\.rz-hand\) \{ font-family: var\(--rz-font\) !important; \}/);
ok(!!btn && PLACES.every((p) => btn[0].includes(p)), 'buttons and boxes there take them too, in every language');
for (const l of ['hi', 'zh']) ok(new RegExp('html:lang\\(' + l + '\\) \\{ --rz-font:').test(css), 'letters set for ' + l);
// Times New Roman stays only on handed-in work
const tnr = [...css.matchAll(/([^{}]+)\{([^{}]*Times New Roman[^{}]*)\}/g)].filter((m) => !/rzc-paper|rzc-ta\b|rz-hand|rzc-k-draft/.test(m[1]));
ok(tnr.length === 0, 'no Ramz words in Times New Roman' + (tnr.length ? ': ' + tnr.map((m) => m[1].trim().slice(0, 60)).join(' | ') : ''));
ok(/\.rz-hand \{[^}]*"Times New Roman"/.test(css) && /\.rzc-paper[^{]*\{[^}]*"Times New Roman"/.test(css), 'handed-in work keeps black Times New Roman');
console.log(fails ? 'FAULTS ' + fails : 'ALL PASS'); process.exit(fails ? 1 : 0);
