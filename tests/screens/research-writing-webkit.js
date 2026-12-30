// Research writing in Safari's engine (iPhone and iPad sizes): it lands on the ways to write, with a research open or not;
// each way's button is whole and on screen; Back goes the way it came
const { session } = require('../ramz/wd.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WEB = process.env.WEB || 'http://127.0.0.1:8087';
let fails = 0, passes = 0; const ok = (c, m, d) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 300) : '')); } };
const WORK = JSON.stringify({ works: [{ id: 'w1', way: 'scratch', at: Date.now(), v: { topic: 'Phone use in bed and sleep quality' }, stage: 'topic' }], cur: 'w1' });
(async () => {
  const lg = await (await fetch('http://127.0.0.1:5092/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const [W, H] of [[390, 844], [820, 1180]]) for (const lang of ['en', 'ar']) for (const work of ['', WORK]) { const tag = W + 'x' + H + ' ' + lang + (work ? ' research open' : ' no research');
    const s = await session(); await s.size(W, H); await s.go(WEB + '/'); await sleep(2500);
    await s.js('localStorage.clear(); localStorage.setItem("mc_auth_token", ' + JSON.stringify(lg.token) + '); localStorage.setItem("mc_user", ' + JSON.stringify(JSON.stringify(lg.user)) + '); localStorage.setItem("ah94_tour_done","1"); localStorage.setItem("mc_orient_v2","1"); localStorage.setItem("mc_tour4_' + lg.user.id + '","1"); localStorage.setItem("ah95_lang","' + lang + '");' + (work ? ' localStorage.setItem("x99_rw1", ' + JSON.stringify(work) + ');' : ' localStorage.removeItem("x99_rw1");') + ' return 1');
    await s.go(WEB + '/'); await sleep(7500); await s.js('try{closeWhatsNew()}catch(e){}; return 1');
    await s.js('rwOpenWriting(); return 1'); await sleep(1500);
    const st = await s.js('var sc=document.getElementById("screen-rw"), vw=document.documentElement.clientWidth; var t=[].slice.call(document.querySelectorAll("#rwPage .x99-rw-tile[data-rw=write], #rwPage .x99-rw-tile[data-rw=how]")).filter(function(x){return x.getClientRects().length}); return { act:(document.querySelector(".screen.active")||{}).id, at: sc ? sc.dataset.at : "", tiles: t.map(function(x){return x.dataset.v}), bad: t.filter(function(x){var r=x.getBoundingClientRect(), g=x.querySelector("strong"); return r.left<-1 || r.right>vw+1 || r.height<40 || (g && g.scrollWidth>g.clientWidth+1)}).map(function(x){return x.dataset.v}), cur: (JSON.parse(localStorage.getItem("x99_rw1")||"{}").cur||""), title: document.getElementById("rwTitle").textContent }');
    ok(st.act === "screen-rw" && st.at === "write" && st.tiles.length === 2 && !st.bad.length, tag + ': the choice of Automatic or Manual, whole and on screen', st);
    if (work) ok(st.cur === 'w1', tag + ': the open research is kept', st.cur);
    await s.js('document.getElementById("rwX").click(); return 1'); await sleep(1200);
    const bk = await s.js('var sc=document.getElementById("screen-rw"); return { act:(document.querySelector(".screen.active")||{}).id, at: sc ? sc.dataset.at : "" }');
    ok(work ? bk.act === 'screen-rw' && bk.at === 'work' : bk.act !== 'screen-rw', tag + ': Back goes ' + (work ? 'to the research' : 'where it came from'), bk);
    await s.quit(); }
  console.log(fails ? fails + ' FAILED (' + (passes + fails) + ' checks)' : 'ALL PASS (' + passes + ' checks)'); process.exit(fails ? 1 : 0);
})();
