// Home, frame by frame, in Safari's engine (WebKitWebDriver at WD): the same as home.js, without slowing the computer
const { session } = require('../ramz/wd.js'); const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WEB = process.env.WEB || 'http://127.0.0.1:8087', [W, H] = (process.env.SIZE || '414x848').split('x').map(Number);
const src = require('fs').readFileSync(__dirname + '/home.js', 'utf8'); const WATCH = src.match(/const WATCH = `([\s\S]*?)`;/)[1];
let fails = 0, passes = 0; const ok = (c, m, d) => { if (c) { passes++; console.log('PASS ' + m); } else { fails++; console.log('FAIL ' + m + (d ? ' ' + JSON.stringify(d).slice(0, 300) : '')); } };
(async () => {
  const lg = await (await fetch('http://127.0.0.1:5092/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  for (const design of ['folders', 'cover']) for (const theme of ['light', 'dark']) {
    const s = await session(); await s.size(W, H); await s.go(WEB + '/'); await sleep(2500);
    await s.js('localStorage.setItem("mc_auth_token", ' + JSON.stringify(lg.token) + '); localStorage.setItem("mc_user", ' + JSON.stringify(JSON.stringify(lg.user)) + '); localStorage.setItem("ah94_tour_done","1"); localStorage.setItem("mc_orient_v2","1"); localStorage.setItem("mc_tour4_' + lg.user.id + '","1"); localStorage.setItem("ah_design","' + design + '"); localStorage.setItem("mc_theme","' + theme + '"); return 1');
    await s.go(WEB + '/'); await sleep(7000); await s.js('try{closeWhatsNew()}catch(e){}; switchTab("home"); return 1'); await sleep(1200);
    await s.js(WATCH.replace(/ 1$/, '') + '; return 1');
    for (const [name, js] of [['the greeting refreshes', 'try{setGreeting()}catch(e){} try{_h70Apply()}catch(e){}'], ['Home is shown again', 'try{_homeContinueShow()}catch(e){}'], ['the app comes back', 'document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("pageshow"))'], ['a scroll down and back', 'window.scrollTo(0,300); setTimeout(function(){window.scrollTo(0,0)},200)']]) {
      await s.js('window.__fr=[]; ' + js + '; return 1'); await sleep(1600);
      const fr = await s.js('return window.__fr');
      const badF = fr.filter((f) => f.bad).length, hidF = fr.filter((f) => f.hid).length, jumps = fr.filter((f, i) => i && !/scroll/.test(name) && (f.top !== fr[i - 1].top || f.h !== fr[i - 1].h || f.x !== fr[i - 1].x || f.name !== fr[i - 1].name)).length;
      ok(fr.length > 20 && !badF && !hidF && !jumps, 'Safari engine, ' + design + ' ' + theme + ', ' + name + ': ' + fr.length + ' frames, old icons in ' + badF + ', card empty in ' + hidF + ', jumps in ' + jumps);
    }
    await s.quit();
  }
  console.log(fails ? fails + ' FAILED (' + (passes + fails) + ' checks)' : 'ALL PASS (' + passes + ' checks)'); process.exit(fails ? 1 : 0);
})();
