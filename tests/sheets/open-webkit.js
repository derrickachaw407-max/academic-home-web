// Opening a sheet in Safari's engine (iPhone and iPad size): every frame from the press on, the sheet is whole and in its
// place (no see-through frame, no frame below the screen or moving)
const { session } = require('../ramz/wd.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WEB = process.env.WEB || 'http://127.0.0.1:8087';
const SHEETS = [['chatsBackdrop', 'openChats'], ['dsBackdrop', 'openDataSaver'], ['memoryBackdrop', 'openMemory'], ['accountSettingsBackdrop', 'openAccountSettings'], ['searchBackdrop', 'openSearch'], ['aiToolsBackdrop', 'openAITools'], ['musicBackdrop', 'openMusic'], ["termsBackdrop", "openTerms"]];
let fails = 0, passes = 0; const ok = (c, m, d) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 300) : '')); } };
(async () => {
  const lg = await (await fetch('http://127.0.0.1:5092/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [W, H] of [[390, 844], [820, 1180]]) {
    const s = await session(); await s.size(W, H); await s.go(WEB + '/'); await sleep(2500);
    await s.js('localStorage.setItem("mc_auth_token", ' + JSON.stringify(lg.token) + '); localStorage.setItem("mc_user", ' + JSON.stringify(JSON.stringify(lg.user)) + '); localStorage.setItem("ah94_tour_done","1"); localStorage.setItem("mc_orient_v2","1"); localStorage.setItem("mc_tour4_' + lg.user.id + '","1"); return 1');
    await s.go(WEB + '/'); await sleep(7500); await s.js('try{closeWhatsNew()}catch(e){}; return 1');
    for (const [id, fn] of SHEETS) {
      await s.js('window.__f=[]; window.__on=true; var el=document.getElementById("' + id + '"); var t0=performance.now(); (function loop(){ if(!window.__on) return; var sh = el.tagName==="DIALOG" ? el : el.firstElementChild; var shown = el.tagName==="DIALOG" ? el.open : getComputedStyle(el).display!=="none"; if (shown) { var o=1; for (var k=sh; k && k.nodeType===1; k=k.parentElement) o*=Number(getComputedStyle(k).opacity); var r=sh.getBoundingClientRect(); window.__f.push([Math.round(performance.now()-t0), Math.round(o*100)/100, Math.round(r.top), Math.round(r.height)]); } requestAnimationFrame(loop); })(); try { ' + fn + '(); } catch(e) { window.__err=String(e); } return 1');
      await sleep(900); const fr = await s.js('window.__on=false; return window.__f');
      const last = fr[fr.length - 1] || [0, 0, -1, 0], faint = fr.filter((f) => f[1] < 1), moved = fr.filter((f) => f[2] !== last[2]);
      ok(fr.length > 5 && !faint.length && !moved.length && last[2] >= 0 && last[2] < 100, W + 'x' + H + ' ' + id + ': ' + fr.length + ' frames, see-through ' + faint.length + ', out of place ' + moved.length + ', at ' + last[2], fr.slice(0, 4));
      await s.js('try{ var el=document.getElementById("' + id + '"); if (el.tagName==="DIALOG") el.close(); else el.style.display="none"; document.querySelectorAll(".modal-backdrop").forEach(function(m){m.style.display="none"}); }catch(e){} return 1'); await sleep(400);
    }
    await s.quit(); }
  console.log(fails ? fails + ' FAILED (' + (passes + fails) + ' checks)' : 'ALL PASS (' + passes + ' checks)'); process.exit(fails ? 1 : 0);
})();
