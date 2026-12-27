// Opening a page in Safari's engine: every frame after the press, the page must be fully there (no see-through frame, no frame where it is not yet shown)
const { session } = require('../ramz/wd.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WEB = process.env.WEB || 'http://127.0.0.1:8087';
let fails = 0, passes = 0; const ok = (c, m) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m); } };
(async () => {
  const lg = await (await fetch('http://127.0.0.1:5092/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const s = await session(); await s.size(414, 848); await s.go(WEB + '/'); await sleep(2500);
  await s.js('localStorage.setItem("mc_auth_token", ' + JSON.stringify(lg.token) + '); localStorage.setItem("mc_user", ' + JSON.stringify(JSON.stringify(lg.user)) + '); localStorage.setItem("ah94_tour_done","1"); localStorage.setItem("mc_orient_v2","1"); localStorage.setItem("mc_sch_locked","0"); localStorage.setItem("mc_tour4_' + lg.user.id + '","1"); return 1');
  await s.go(WEB + '/'); await sleep(7500); await s.js('try{closeWhatsNew()}catch(e){}; return 1');
  for (const tab of ['ramzai', 'home', 'tools', 'research', 'ramzai', 'library', 'home']) {
    await s.js('window.__op=[]; window.__opOn=true; var t0=performance.now(); (function loop(){ var a=document.querySelector(".screen.active"); if (a) { var o=1; for (var k=a; k && k.nodeType===1; k=k.parentElement) o*=Number(getComputedStyle(k).opacity); var r=a.getBoundingClientRect(); window.__op.push({ t: Math.round(performance.now()-t0), id: a.id, o: Math.round(o*100)/100, y: Math.round(r.top) }); } if (window.__opOn) requestAnimationFrame(loop); })(); switchTab("' + tab + '"); return 1');
    await sleep(1200); const fr = await s.js('window.__opOn=false; return window.__op');
    const mine = fr.filter((f) => f.id && f.id.indexOf(tab === 'ramzai' ? 'screen-ai' : 'screen-' + tab) === 0 || (tab === 'ramzai' && f.id === 'screen-ai'));
    const faint = fr.filter((f) => f.o < 1), moved = mine.filter((f, i) => i && f.y !== mine[i - 1].y);
    ok(fr.length > 20 && !faint.length && !moved.length, 'open ' + tab + ': ' + fr.length + ' frames, see-through frames ' + faint.length + (faint.length ? ' (lowest ' + Math.min.apply(0, faint.map((f) => f.o)) + ', until ' + faint[faint.length - 1].t + ' ms)' : '') + ', frames where the page moved ' + moved.length);
  }
  await s.quit(); console.log(fails ? fails + ' FAILED (' + (passes + fails) + ' checks)' : 'ALL PASS (' + passes + ' checks)'); process.exit(fails ? 1 : 0);
})();
