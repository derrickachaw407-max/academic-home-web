// Opening each tool page in Safari's engine, the way a person does (its row on Tools or its button, tests/pages.js): from the
// first frame the page shows, it must be fully there (each frame is read just after it is drawn, so what other parts of
// the app change before the same frame is drawn counts as drawn together): not see-through, not moving, and not shown empty and filled a moment later.
// Env: WEB, PAGES (comma list), SIZE (414x848)
const { session } = require('../ramz/wd.js'); const { ROW, FN } = require('../pages.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WEB = process.env.WEB || 'http://127.0.0.1:8087', [W, H] = (process.env.SIZE || '414x848').split('x').map(Number);
const PAGES = (process.env.PAGES || 'rw,path,surveys,interviews,analyse,sample,cites,results,library,proof,handout,kept,projects,natural,aid,films,correct,guides,scan,word-editor,convert,pdftools,activity,slides,you,pricing').split(',');
let fails = 0, passes = 0; const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };
const opener = (pg) => ROW[pg] ? 'switchTab("tools"); var rows=[].slice.call(document.querySelectorAll("#screen-tools button, #screen-tools [role=button], #screen-tools a")); var e=rows.filter(function(r){ return [].slice.call(r.querySelectorAll("*")).some(function(k){ return !k.children.length && k.textContent.replace(/\\s+/g," ").trim()===' + JSON.stringify(ROW[pg]) + '; }); })[0]; window.__t0=performance.now(); if (e) e.click(); else switchTab(' + JSON.stringify(pg) + ');'
  : FN[pg] ? 'window.__t0=performance.now(); ' + FN[pg] + '();' : 'window.__t0=performance.now(); switchTab(' + JSON.stringify(pg) + ');';
(async () => {
  const lg = await (await fetch('http://127.0.0.1:5092/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  // a fresh window every 10 pages: in one long run Safari's engine (software drawing) stops giving frames after about 23 pages
  let s = null, used = 0;
  const fresh = async () => { if (s) await s.quit(); s = await session(); await s.size(W, H); await s.go(WEB + '/'); await sleep(2500);
  await s.js('localStorage.setItem("mc_auth_token", ' + JSON.stringify(lg.token) + '); localStorage.setItem("mc_user", ' + JSON.stringify(JSON.stringify(lg.user)) + '); localStorage.setItem("ah94_tour_done","1"); localStorage.setItem("mc_tour4_' + lg.user.id + '","1"); localStorage.setItem("ah_design","folders"); return 1');
  await s.go(WEB + '/'); await sleep(7500); await s.js('try{closeWhatsNew()}catch(e){}; return 1'); used = 0; };
  for (const pg of PAGES) {
    if (!s || used++ >= 10) await fresh();
    await s.js('try{switchTab("home")}catch(e){}; return 1'); await sleep(700);
    await s.js('window.__op=[]; window.__opOn=true; window.__t0=performance.now(); var __rd=function(){ var a=document.getElementById("screen-' + pg + '"); if (a && a.classList.contains("active")) { var o=1; for (var k=a; k && k.nodeType===1; k=k.parentElement) o*=Number(getComputedStyle(k).opacity); var r=a.getBoundingClientRect(), n=0, all=a.querySelectorAll("*"); for (var i=0;i<all.length;i++) if (all[i].getClientRects().length) n++; window.__op.push({ t: Math.round(performance.now()-window.__t0), o: Math.round(o*100)/100, y: Math.round(r.top), n: n }); } }; (function loop(){ if (!window.__opOn) return; setTimeout(__rd, 0); requestAnimationFrame(loop); })(); try { ' + opener(pg) + ' } catch (e) {} return 1');
    await sleep(2200); const fr = await s.js('window.__opOn=false; return window.__op');
    if (!fr.length) { const st = await s.js('return [window.currentTab, [].slice.call(document.querySelectorAll(".screen.active")).map(function(x){return x.id}).join("+"), [].slice.call(document.querySelectorAll(".modal-backdrop")).filter(function(m){return getComputedStyle(m).display!=="none"}).map(function(m){return m.id}).join("+")].join(" | ")'); ok(false, 'open ' + pg + ': the page never showed (now: ' + st + ')'); continue; }
    const last = fr[fr.length - 1].n, faint = fr.filter((f) => f.o < 1), moved = fr.filter((f, i) => i && f.y !== fr[i - 1].y), thin = fr.filter((f) => f.n < last * 0.5);
    ok(!faint.length && !moved.length && !thin.length, 'open ' + pg + ': ' + fr.length + ' frames from ' + fr[0].t + ' ms, ' + last + ' parts; see-through ' + faint.length + ', moving ' + moved.length + ', shown with under half its parts ' + thin.length + (thin.length ? ' (first ' + thin[0].n + ' parts at ' + thin[0].t + ' ms, until ' + thin[thin.length - 1].t + ' ms)' : ''));
  }
  await s.quit(); console.log(fails ? fails + ' FAILED (' + passes + ' passed)' : 'ALL PASS (' + passes + ' checks)'); process.exit(fails ? 1 : 0);
})();
