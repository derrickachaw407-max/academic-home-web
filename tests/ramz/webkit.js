// The same Ramz checks in the real WebKit engine (WebKitGTK through WebKitWebDriver on port 4444, at an iPhone's size).
// WEBWK is a local server that sends /api to the test copy (serve.js with PROXY=http://127.0.0.1:5092). Prints PASS/FAIL and ALL PASS.
const { session } = require('./wd.js');
const WEB = process.env.WEBWK || 'http://localhost:8094', LOCAL = 'http://127.0.0.1:5092';
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/27.0.1 Mobile/15E148 Safari/604.1';
let fails = 0; const ok = (c, m, x) => { console.log((c ? 'PASS ' : 'FAIL ') + m + (c || x === undefined ? '' : ' ' + JSON.stringify(x))); if (!c) fails++; };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const ON = 'var vt = window.visualViewport ? visualViewport.offsetTop : 0, vh = window.visualViewport ? visualViewport.height : innerHeight; var r = function (id) { var e = document.getElementById(id); if (!e || !e.getClientRects().length) return null; var b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; }; var t = r("aiPanelBtn"), x = r("aiComposer"); var inn = function (q) { return q && q[0] >= vt - 1 && q[1] <= vt + vh + 1; }; return { top: t, box: x, y: Math.round(scrollY), fixed: /x99-rzfix|rzc-stage/.test(document.documentElement.className), ok: inn(t) && inn(x) };';
(async () => {
  const login = await (await fetch(LOCAL + '/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: 'ama.test@example.com', password: 'violet-river-42' }) })).json();
  const ls = { ah94_tour_done: '1', mc_orient_v2: '1', mc_sch_locked: '0', mc_auth_token: login.token, mc_user: JSON.stringify(login.user) }; ls['mc_tour4_' + login.user.id] = '1';
  const s = await session(UA);
  try {
    await s.size(414, 896); await s.go(WEB + '/'); await sleep(2500);
    await s.js('var l = arguments[0]; Object.keys(l).forEach(function (k) { localStorage.setItem(k, l[k]); });', [ls]); await s.go(WEB + '/'); await sleep(8000);
    await s.js('window.__errs = []; window.addEventListener("error", function (e) { window.__errs.push(String(e.message)); }); try { closeWhatsNew(); } catch (e) {} try { schKeyClose(); } catch (e) {} switchTab("ai"); try { aiPickTool("chat"); } catch (e) {}'); await sleep(1000);
    await s.js('var h = []; for (var i = 0; i < 24; i++) { h.push({ role: "user", content: "Question " + (i + 1) }); h.push({ role: "assistant", content: new Array(5).join("A careful answer about sampling in a small study. ") }); } remyChatHistory.length = 0; h.forEach(function (m) { remyChatHistory.push(m); }); _chatShow("remy", h, null);');
    await s.js('switchTab("tools"); var d = document.createElement("div"); d.id = "tallT"; d.style.height = "6000px"; document.querySelector("#screen-tools").appendChild(d);'); await sleep(800);
    // (leaving Ramz goes one step back in the browser's history; on a slow computer that step ends late and puts the page back at its top, so scroll until it stays)
    let far = 0; for (let i = 0; i < 6 && far < 4000; i++) { await s.js('window.scrollTo(0, 5200);'); await sleep(1600); far = await s.js('return Math.round(scrollY);'); }
    await s.js('switchTab("ai"); try { aiPickTool("chat"); } catch (e) {}'); await sleep(1800);
    let r = await s.js(ON); ok(far > 4000 && r.fixed && r.ok && r.y === 0, 'WebKit: opened from far down a long page (' + far + '): bar and box on the screen, page not scrolled', r);
    await s.shot(__dirname + '/shots/ramz-webkit-iphone.png');
    const end = await s.js('try { _scrollActiveChatToLatest(); } catch (e) {} var x = document.getElementById(document.documentElement.classList.contains("rzc-stage") ? "aiRemyPanel" : "screen-ai"); return [Math.round(x.scrollTop), x.scrollHeight - x.clientHeight, Math.round(scrollY)];'); await sleep(300);
    const end2 = await s.js('var x = document.getElementById(document.documentElement.classList.contains("rzc-stage") ? "aiRemyPanel" : "screen-ai"); return [Math.round(x.scrollTop), x.scrollHeight - x.clientHeight];');
    ok(end2[1] > 300 && end2[0] >= end2[1] - 2 && end[2] === 0, 'WebKit: the newest message comes into view in Ramz\'s own messages', [end, end2]);
    await s.js('document.documentElement.scrollTop = 900; window.dispatchEvent(new Event("scroll"));'); await sleep(400);
    r = await s.js(ON); ok(r.ok && r.y === 0, 'WebKit: a scroll of the app\'s page is undone at once', r);
    await s.js('switchTab("tools");'); await sleep(600); await s.js('window.scrollTo(0, 4800);'); await sleep(300); await s.js('switchTab("ai"); try { aiPickTool("chat"); } catch (e) {}'); await sleep(1500);
    r = await s.js(ON); ok(r.ok && r.y === 0, 'WebKit: back to Ramz from a tool left scrolled far down', r);
    await s.js('var i = document.getElementById("deckInput") || document.getElementById("remyInput"); if (i) i.focus();'); await s.size(414, 560); await sleep(900);
    r = await s.js(ON); ok(r.ok, 'WebKit: with the visible part made smaller while the box has the focus, bar and box stay in it', r);
    await s.js('document.activeElement && document.activeElement.blur();'); await s.size(414, 896); await sleep(1000);
    r = await s.js(ON); ok(r.ok && r.y === 0, 'WebKit: after that, bar and box are back', r);
    await s.js('document.dispatchEvent(new Event("visibilitychange")); window.dispatchEvent(new Event("pageshow"));'); await sleep(900);
    r = await s.js(ON); ok(r.ok, 'WebKit: coming back to the app from another app', r);
    await s.js('switchTab("tools");'); await sleep(800); const back = await s.js('window.scrollTo(0, 3000); return [document.documentElement.classList.contains("x99-rzfix"), Math.round(scrollY)];');
    ok(!back[0] && back[1] > 2000, 'WebKit: other pages scroll as before once Ramz is closed', back);
    // a real long press (touch, through the browser's own input) on Ramz's answer: one menu, no text chosen
    await s.js('switchTab("ai"); try { aiPickTool("chat"); } catch (e) {}'); await sleep(1200);
    await s.js('var h = remyChatHistory.slice(0, 4); remyChatHistory.length = 0; h.forEach(function (m) { remyChatHistory.push(m); }); _chatShow("remy", h, null);'); await sleep(800);
    const at = await s.js('var e = [].slice.call(document.querySelectorAll("#remyChatMessages .chat-bubble-assistant")).filter(function (x) { return x.getClientRects().length; }).pop(); var r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + Math.min(r.height / 2, 40)) };');
    // this WebKit (WebKitGTK on a computer) has no touch screen: a touch through its own input arrives as a mouse, so the
    // finger's touch events are sent from the page, at the same place and for the same time
    const how = 'touch events sent from the page'; { await s.js('var x = arguments[0], y = arguments[1], t = document.elementFromPoint(x, y); function f(k) { var o = { identifier: 1, target: t, clientX: x, clientY: y }; var ev = new Event(k, { bubbles: true, cancelable: true }); Object.defineProperty(ev, "touches", { value: k === "touchend" ? [] : [o] }); Object.defineProperty(ev, "changedTouches", { value: [o] }); t.dispatchEvent(ev); } f("touchstart"); setTimeout(function () { f("touchend"); }, 900);', [at.x, at.y]); }
    await sleep(1400);
    const lp = await s.js('return { menus: [].slice.call(document.querySelectorAll(".x99-menu, .x93-menu")).filter(function (m) { return m.getClientRects().length; }).map(function (m) { return m.className + ": " + m.textContent; }), sel: String(getSelection()).length, y: Math.round(scrollY) };');
    await s.shot(__dirname + '/shots/press-webkit.png');
    ok(lp.menus.length === 1 && /x99-menu/.test(lp.menus[0]) && lp.sel === 0 && lp.y === 0, 'WebKit (' + how + '): a long press on Ramz\'s answer opens one menu, chooses no text and moves nothing', lp);
    // the iPhone's keyboard as its own report gave it (Dec 24): the visible part 481 tall and 367 down on a 414 x 848 screen,
    // the page keeping its full height. This WebKit has no keyboard, so those values are given to the page's own visible-part
    // object. The box and the top bar must then be fully inside the visible part, for each of Ramz's tools.
    await s.size(414, 848); await sleep(800);
    for (const tool of ['chat', 'quiz', 'deck', 'summarize']) {
      await s.js('switchTab("ai"); aiPickTool(arguments[0]); var c = document.querySelector("#aiComposer textarea:not([hidden])"); if (c) c.focus();', [tool]); await sleep(700);
      await s.js('var v = window.visualViewport; window.__kbH = 481; window.__kbT = 367; Object.defineProperty(v, "height", { configurable: true, get: function () { return window.__kbH == null ? document.documentElement.clientHeight : window.__kbH; } }); Object.defineProperty(v, "offsetTop", { configurable: true, get: function () { return window.__kbH == null ? 0 : window.__kbT; } }); v.dispatchEvent(new Event("resize")); v.dispatchEvent(new Event("scroll"));'); await sleep(1000);
      const k = await s.js('var t = 367, h = 481; function R(id) { var e = document.getElementById(id); if (!e) return null; var b = e.getBoundingClientRect(); return [Math.round(b.top), Math.round(b.bottom)]; } var bar = R("aiPanelBtn"), box = R("aiComposer"); function inn(x) { return !!x && x[0] >= t - 1 && x[1] <= t + h + 1; } return { bar: bar, box: box, ok: inn(bar) && inn(box), kb: /x99-rzkb|rzc-kb/.test(document.documentElement.className) };');
      ok(k.ok && k.kb, 'WebKit, iPhone keyboard (visible part 481 tall, 367 down), ' + tool + ': the box and the top bar are fully inside the visible part', k);
      if (tool === 'chat') await s.shot(__dirname + '/shots/kb-open-webkit-chat.png');
      await s.js('document.activeElement && document.activeElement.blur(); window.__kbH = null; window.visualViewport.dispatchEvent(new Event("resize"));'); await sleep(700);
      const c = await s.js('var s = document.getElementById("screen-ai").getBoundingClientRect(), b = document.getElementById("aiComposer").getBoundingClientRect(), H = document.documentElement.clientHeight; return { top: Math.round(s.top), bottom: Math.round(s.bottom), boxBottom: Math.round(b.bottom), H: H };');
      ok(c.top <= 1 && c.bottom >= c.H - 1 && c.boxBottom >= c.H - 40, 'WebKit, keyboard closed again, ' + tool + ': Ramz fills the screen and the box is at its bottom', c);
    }
    const errs = await s.js('return window.__errs;'); ok(!errs.length, 'WebKit: no script errors', errs);
  } finally { await s.quit(); }
  console.log(fails ? fails + ' FAILED' : 'ALL PASS'); process.exit(fails ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
