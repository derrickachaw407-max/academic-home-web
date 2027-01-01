// 12.1: Ramz's chat in the real WebKit engine (every iPhone browser uses it): no message is left undrawn while flinging.
// The cause on Dec 31 was far-away messages skipped with content-visibility, which WebKit redraws only once a fling stops.
const { session } = require('./wd.js');
const WEB = process.env.WEBWK || 'http://localhost:8094', LOCAL = 'http://127.0.0.1:5092', OUT = process.env.OUT || '/tmp/rs/rz';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/15E148 Safari/604.1';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const keys = (t) => [{ type: 'key', id: 'k', actions: [...t].flatMap((c) => [{ type: 'keyDown', value: c }, { type: 'keyUp', value: c }]) }];
(async () => {
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ls = { ah94_tour_done: '1', mc_orient_v2: '1', mc_sch_locked: '0', mc_auth_token: login.token, mc_user: JSON.stringify(login.user) }; ls['mc_tour4_' + login.user.id] = '1';
  const s = await session(UA);
  try {
    await s.size(414, 896); await s.go(WEB + '/'); await sleep(2500);
    await s.js('var l = arguments[0]; Object.keys(l).forEach(function (k) { localStorage.setItem(k, l[k]); });', [ls]); await s.go(WEB + '/'); await sleep(8000);
    await s.js('try { closeWhatsNew(); } catch (e) {} setRemySubmode("chat");'); await sleep(2500);
    for (const q of ['What is engineering?', 'Explain more simply', 'Give an example', 'Compare mitosis and meiosis', 'Give me a way to remember it', 'Quiz me on both', 'What is the difference between coding and programming?', 'Shorter']) {
      await s.js("var t = document.getElementById(\"remyInput\"); t.value = arguments[0]; t.dispatchEvent(new Event(\"input\", { bubbles: true })); sendRemyChatMessage();", [q]);
      for (let i = 0; i < 40; i++) { await sleep(500); if (await s.js('var l = remyChatHistory; return l.length > 0 && !l.some(function (e) { return e.pending || e.wait; }) && !Object.keys(rzc.state.A).length;')) break; }
    }
    const n = await s.js('return document.querySelectorAll("#remyChatMessages .chat-bubble-assistant, #remyChatMessages .chat-bubble-user").length;');
    ok(n >= 12, 'a long chat to fling through', n);
    const skipped = await s.js('return [].slice.call(document.querySelectorAll("#remyChatMessages *")).filter(function (e) { return e.classList.contains("rzc-far") || getComputedStyle(e).contentVisibility === "auto"; }).length;');
    ok(skipped === 0, 'no message is skipped from drawing in WebKit', skipped);
    // fling from the end to the top and back in big steps, and look at the screen halfway
    const shots = [];
    for (const f of [0.75, 0.5, 0.2, 0, 0.4, 0.9]) {
      await s.js('var p = document.getElementById("aiRemyPanel"); p.scrollTop = (p.scrollHeight - p.clientHeight) * arguments[0];', [f]);
      await sleep(40);
      const seen = await s.js('var p = document.getElementById("aiRemyPanel").getBoundingClientRect(), y = p.top + p.height / 2, hit = 0; for (var x = 30; x < 400; x += 30) for (var dy = -160; dy <= 160; dy += 80) { var e = document.elementFromPoint(x, y + dy); if (e && e.closest && e.closest("#remyChatMessages [class*=chat-bubble], #remyChatMessages .remy-followups, #remyChatMessages .rzc-acts")) hit++; } return hit;');
      shots.push(seen);
      if (f === 0.5) await s.shot(`${OUT}/fling-webkit-halfway.png`);
    }
    ok(shots.every((h) => h > 0), 'messages are on screen at every point of the fling', shots);
  } catch (e) { console.log('ERR', e.message); fails++; } finally { await s.quit(); }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS');
})();
