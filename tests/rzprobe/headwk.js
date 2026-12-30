const { session } = require('../ramz/wd.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WEB = process.env.WEB || 'http://127.0.0.1:8087';
(async () => {
  const lg = await (await fetch('http://127.0.0.1:5092/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const s = await session(); await s.size(414, 848); await s.go(WEB + '/'); await sleep(2500);
  await s.js('localStorage.setItem("mc_auth_token", ' + JSON.stringify(lg.token) + '); localStorage.setItem("mc_user", ' + JSON.stringify(JSON.stringify(lg.user)) + '); localStorage.setItem("ah94_tour_done","1"); localStorage.setItem("mc_orient_v2","1"); localStorage.setItem("mc_sch_locked","0"); localStorage.setItem("mc_tour4_' + lg.user.id + '","1"); localStorage.setItem("ah_design","cover"); localStorage.setItem("mc_theme","dark"); return 1');
  await s.go(WEB + '/'); await sleep(7000); await s.js('try{closeWhatsNew()}catch(e){}; switchTab("ramzai"); return 1'); await sleep(2500);
  console.log(JSON.stringify(await s.js('var g=function(q){var e=document.querySelector(q); if(!e) return null; var r=e.getBoundingClientRect(), c=getComputedStyle(e); return [r.top,r.bottom,c.backgroundColor,c.paddingTop,c.overflowY]}; return {iw:innerWidth, ih:innerHeight, dpr:devicePixelRatio, top:g("#screen-ai .ai-top"), panel:g("#aiRemyPanel"), msgs:g("#remyChatMessages"), first:g("#remyChatMessages > *")}')));
  await s.shot('/tmp/rz/wk-cover-dark.png'); await s.quit();
})();
