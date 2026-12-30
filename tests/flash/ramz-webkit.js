// Ramz's chat in Safari's engine: a long chat scrolled fast and slow. Two measures:
// 1. every animation frame, no message inside the visible part of the chat may be hidden, see-through or skipped by the browser;
// 2. pictures taken while it scrolls are kept in OUT, to be read for gaps (python3 tests/flash/gaps.py OUT).
const { session } = require('../ramz/wd.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms)); const fs = require('fs');
const WEB = process.env.WEB || 'http://127.0.0.1:8087', OUT = process.env.OUT || '/tmp/rzshots', [W, H] = (process.env.SIZE || '414x848').split('x').map(Number);
let fails = 0, passes = 0; const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };
const msgs = []; for (let i = 0; i < 40; i++) { msgs.push({ role: 'user', content: 'Question ' + i + ': how should I plan the chapter I am writing this week?', t: Date.now() - 1e7 + i * 1e5 }); msgs.push({ role: 'assistant', content: 'Answer ' + i + '. Keep the chapter short and clear, and check each source before you cite it. Read it aloud once, then cut what you would skip as a reader. Write the next part tomorrow morning while it is fresh.', t: Date.now() - 1e7 + i * 1e5 + 5e4 }); }
const WATCH = `window.__rz = []; window.__rzOn = true; (function loop() { var p = document.getElementById("aiRemyPanel"), m = document.getElementById("remyChatMessages");
  if (p && m) { var pr = p.getBoundingClientRect(), bad = 0, seen = 0; [].forEach.call(m.children, function (k) { var r = k.getBoundingClientRect(); if (r.bottom < pr.top + 4 || r.top > pr.bottom - 4 || !r.height) return; seen++;
      var c = getComputedStyle(k); if (c.visibility === "hidden" || Number(c.opacity) < 1 || (k.checkVisibility && !k.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true }))) bad++; });
    var s = getComputedStyle(p); window.__rz.push({ y: Math.round(p.scrollTop), seen: seen, bad: bad, mask: (s.webkitMaskImage || s.maskImage || "none") !== "none" }); }
  if (window.__rzOn) requestAnimationFrame(loop); })(); 1`;
(async () => {
  const lg = await (await fetch('http://127.0.0.1:5092/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const tag = process.env.TAG || 'x';
  for (const [design, theme, bg] of [['folders', 'light', 'plain'], ['cover', 'dark', 'plain'], ['folders', 'light', 'forest'], ['cover', 'light', 'clouds']]) {
    const s = await session(); await s.size(W, H); await s.go(WEB + '/'); await sleep(2500);
    await s.js('var u=' + JSON.stringify(JSON.stringify(lg.user)) + ', id=' + lg.user.id + '; localStorage.setItem("mc_auth_token", ' + JSON.stringify(lg.token) + '); localStorage.setItem("mc_user", u); localStorage.setItem("ah94_tour_done","1"); localStorage.setItem("mc_orient_v2","1"); localStorage.setItem("mc_tour4_"+id,"1"); localStorage.setItem("mc_sch_locked","0"); localStorage.setItem("ah_design","' + design + '"); localStorage.setItem("mc_theme","' + theme + '"); ' + (bg === 'plain' ? 'localStorage.removeItem("ah94_bg");' : 'localStorage.setItem("ah94_bg","' + bg + '");') + ' localStorage.setItem("mc_chats_"+id, ' + JSON.stringify(JSON.stringify({ remy: msgs, cite: [], remyChat: { id: 'c1', title: 'Chapter plan', created: Date.now() - 1e7 }, citeChat: null })) + '); return 1');
    await s.go(WEB + '/'); await sleep(7500); await s.js('try{closeWhatsNew()}catch(e){}; switchTab("ramzai"); return 1'); await sleep(2500);
    const name = tag + '-' + design + '-' + theme + '-' + bg; await s.shot(OUT + '/' + name + '-start.png');
    for (const [speed, step] of [['fast', 160], ['slow', 14]]) {
      await s.js('window.__go = false; return 1'); await sleep(200);   // the fast scroll's loop can still be running when the pictures stop; end it before the next start
      await s.js('var p=document.getElementById("aiRemyPanel"); p.scrollTop=p.scrollHeight; return 1'); await sleep(500);
      await s.js(WATCH.replace(/ 1$/, '') + '; window.__go = true; (function run(){ var p=document.getElementById("aiRemyPanel"); if (!p || !window.__go) return; p.scrollTop = Math.max(0, p.scrollTop - ' + step + '); if (p.scrollTop > 0) requestAnimationFrame(run); else { window.__go = false; } })(); return 1');
      let k = 0; for (let t = 0; t < (speed === 'fast' ? 8 : 40) && (await s.js('return !!window.__go')); t++) { await s.shot(OUT + '/' + name + '-' + speed + '-' + String(k++).padStart(2, '0') + '.png'); }
      await s.js('window.__rzOn=false; return 1'); const fr = await s.js('return window.__rz');
      const bad = fr.filter((f) => f.bad).length, empty = fr.filter((f) => !f.seen).length;
      ok(fr.length > 5 && !bad && !empty, name + ', ' + speed + ' scroll: ' + fr.length + ' frames, ' + k + ' pictures, frames with a hidden message ' + bad + ', frames with no message ' + empty + ', fading edge ' + (fr.some((f) => f.mask) ? 'yes' : 'no'));
    }
    await s.quit();
  }
  console.log(fails ? fails + ' FAILED (' + (passes + fails) + ' checks)' : 'ALL PASS (' + passes + ' checks)'); process.exit(fails ? 1 : 0);
})();
