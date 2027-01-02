/* Check files: small steps a person takes, by name, and the scenes made of them. A set can also bring its own steps (js). */
(function () {
  var W = window, D = document, O = W.CK || {};
  var wait = W.wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var say = W.say = function (t, done) { W.TELL({ check: typeof t === "string" ? t : JSON.stringify(t), done: !!done }); };
  var seen = W.seen = function (e) { if (!e || !e.getClientRects().length) return false; var c = getComputedStyle(e); return c.visibility !== "hidden" && +c.opacity > 0.05; };
  W.$ = function (s) { return D.querySelector(s); }; W.$$ = function (s) { return [].slice.call(D.querySelectorAll(s)); };
  // a press as a finger makes it: pointer, mouse and click, at the middle of the thing
  W.tap = function (e, txt) { if (typeof e === "string") { var l = W.$$(e).filter(seen); if (txt) l = l.filter(function (b) { return (b.textContent + " " + (b.getAttribute("aria-label") || "")).indexOf(txt) >= 0; }); e = l[0]; } if (!e) return false; var r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, o = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerType: O.touch ? "touch" : "mouse", button: 0 };
    e.dispatchEvent(new PointerEvent("pointerdown", o)); var go = e.dispatchEvent(new MouseEvent("mousedown", o)); if (go) { var f = e.closest("button,input,select,textarea,[contenteditable=true],[tabindex]"); if (f && f !== D.activeElement) f.focus({ preventScroll: true }); else if (!f && D.activeElement) D.activeElement.blur(); } e.dispatchEvent(new PointerEvent("pointerup", o)); e.dispatchEvent(new MouseEvent("mouseup", o)); e.click(); return true; };
  W.fill = function (s, v) { var e = typeof s === "string" ? W.$(s) : s; if (!e) return false; e.focus(); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return true; };
  // typing into the document the way a keyboard does it
  W.caret = function (node, at) { var r = D.createRange(), s = getSelection(); r.setStart(node, at == null ? 0 : at); r.collapse(true); s.removeAllRanges(); s.addRange(r); };
  W.pick = function (from, a, to, b) { var r = D.createRange(), s = getSelection(); r.setStart(from, a); r.setEnd(to || from, b); s.removeAllRanges(); s.addRange(r); };
  W.words = function (txt, n) { var w = D.createTreeWalker(W.$("#weDoc"), NodeFilter.SHOW_TEXT), t, i; n = n || 0; while ((t = w.nextNode())) { i = t.nodeValue.indexOf(txt); if (i >= 0 && !n--) { W.pick(t, i, t, i + txt.length); return true; } } return false; };
  W.end = function () { var d = W.$("#weDoc"), p = [].slice.call(d.querySelectorAll(".we-p")).pop(); d.focus(); var r = D.createRange(); r.selectNodeContents(p); r.collapse(false); var s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  W.type = function (t) { var go = function (k, v) { var a = D.activeElement, e = new InputEvent("beforeinput", { inputType: k, data: v || null, bubbles: true, cancelable: true }); if (a.dispatchEvent(e)) D.execCommand(k, false, v); }; t.split("\n").forEach(function (l, i) { if (i) go("insertParagraph"); if (l) go("insertText", l); }); };
  W.key = function (k, o) { var t = D.activeElement || D.body, e = Object.assign({ key: k, bubbles: true, cancelable: true }, o || {}); var go = t.dispatchEvent(new KeyboardEvent("keydown", e)); t.dispatchEvent(new KeyboardEvent("keyup", e)); return go; };
  W.send = async function (name, blob) { var b = new Uint8Array(await blob.arrayBuffer()); W.TELL({ px: name, bytes: b }); };
  // the same save the app sends to the server, handed out so the real engine can write the file from it
  W.outSave = async function (name) { W.LASTSAVE = null; weSave(); for (var i = 0; i < 80 && !W.LASTSAVE; i++) await wait(100); var f = W.LASTSAVE; if (!f) return say("nothing was sent: " + ERRS.slice(0, 3)); var o = { name: f.get("name") || "", plan: JSON.parse(f.get("plan")), assets: {} }, l = f.getAll("assets"); for (var j = 0; j < l.length; j++) { var b = new Uint8Array(await l[j].arrayBuffer()), t = ""; b.forEach(function (c) { t += String.fromCharCode(c); }); o.assets[l[j].name] = btoa(t); } await W.send(name, new Blob([JSON.stringify(o)])); };
  W.pic = function (w, h) { return new Promise(function (ok) { var c = D.createElement("canvas"); c.width = w; c.height = h; var x = c.getContext("2d"); x.fillStyle = "#EEF2FA"; x.fillRect(0, 0, w, h); x.fillStyle = "#1F4FA3"; [0.35, 0.55, 0.45, 0.8].forEach(function (k, i) { x.fillRect(w * (0.1 + i * 0.22), h * (1 - k), w * 0.13, h * k - 6); }); c.toBlob(function (b) { ok(new File([b], "chart.png", { type: "image/png" })); }, "image/png"); }); };
  W.part = async function (n) { for (var i = 0; i < 100 && !(W._partIsIn && _partIsIn(n)); i++) await wait(50); };
  var S = W.SCN = {
    home: async function () { switchTab("home"); await wait(600); },
    start: async function () { openWordEditor(); await wait(900); },
    blank: async function () { await S.start(); weNew(); await wait(500); },
    tpl: async function (id) { await S.start(); weNew(id); await wait(600); },
    open: async function (n) { await S.start(); await weOpen(new File(["PK"], n + ".docx", { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" })); await wait(900); }
  };
  // 12.1 scenes: Ramz's chat with a long made-up chat, the quiz in the chat and opened full page, the editor on a phone
  var CHAT = [
    ["What is engineering?", "Engineering is the use of science, mathematics and practical experience to design, build and improve things that solve real problems, such as bridges, machines, software, power systems and medical devices.\n\nIts main branches include civil, mechanical, electrical, chemical and computer engineering."],
    ["Explain more simply", "Engineers take what scientists know and use it to make useful things that work within limits of money, time and safety.\n\nA scientist asks why a bridge holds weight. An engineer builds one that holds a certain weight for a certain cost."],
    ["Give an example", "A town needs a bridge for lorries of 40 tonnes, with a budget and 18 months to build it.\n\nCivil engineers pick the materials, work out the loads, plan the foundations and check that it stays safe in floods and strong wind."],
    ["Compare mitosis and meiosis", "The main difference is what each one makes and what it needs.\n\n| | Mitosis | Meiosis |\n|---|---|---|\n| Divisions | One | Two |\n| New cells | 2, the same | 4, all different |\n| Used for | Growth and repair | Eggs and sperm |\n\nIf the question says growth, think mitosis. If it says variation, think meiosis."],
    ["What is the difference between coding and programming?", "Coding is writing the instructions a computer follows. Programming is the whole job around it: working out what the program must do, planning it, writing the code, testing it and fixing it.\n\nSo coding is one part of programming, the way laying bricks is one part of building a house.", ["Give me a way to remember it", "Quiz me on both", "Put it in an exam answer"]]
  ];
  S.chat = async function (n) {
    var k = (n || "") === "short" ? CHAT.slice(-1) : CHAT, l = [];
    var t0 = new Date(); t0.setHours(9, 30, 0, 0); t0 = +t0;   // made-up times, two minutes apart, so each message shows its time
    k.forEach(function (c, i) { l.push({ role: "user", content: c[0], at: t0 + i * 240000 }); var a = { role: "assistant", content: c[1], at: t0 + i * 240000 + 60000 }; if (c[2]) a.next = c[2]; l.push(a); });
    try { localStorage.setItem("mc_chats_7", JSON.stringify({ remy: l, cite: [] })); } catch (e) {}
    setRemySubmode("chat"); await wait(700); try { remyChatHistory.length = 0; restoreChats(); } catch (e) { say("restore: " + e.message); } await wait(1200);
    var p = D.getElementById("aiRemyPanel"); if (p) p.scrollTop = p.scrollHeight; await wait(600);
  };
  // scrolled back a little, so the way down shows
  S.back = async function (n) { var p = D.getElementById("aiRemyPanel"); if (!p) return; p.scrollTop = Math.max(0, p.scrollHeight - p.clientHeight - (+n || 320)); p.dispatchEvent(new Event("scroll")); dispatchEvent(new Event("scroll")); await wait(300); try { window.rzc && rzc.down && rzc.down(); } catch (e) {} await wait(500); };
  var QUIZ = [{ question: "A town council hires a professional to design a bridge that must carry a certain load, fit within a fixed budget, and be built within eighteen months. How would this role be distinguished from that of a pure scientist studying the physics of structural loads?", type: "short_answer", options: [], correct_answer: "The engineer builds within limits.", explanation: "Engineering uses science under limits of cost and time.", difficulty: "easy" }, { question: "Which of these is a main branch of engineering?", type: "multiple_choice", options: ["Civil", "History", "Poetry", "Law"], correct_answer: "Civil", explanation: "It deals with bridges and roads.", difficulty: "easy" }, { question: "What does a load mean for a bridge?", type: "short_answer", options: [], correct_answer: "The forces it has to carry.", explanation: "Its own weight and the traffic on it.", difficulty: "medium" }];
  S.quiz = async function () {
    openAITool("quiz"); await wait(900); await W.part("study"); await wait(300);
    try { quizGeneratedData = { questions: JSON.parse(JSON.stringify(QUIZ)), title: "Photosynthesis", audience: "students", kind: "mixed" }; startQuizPractice(); } catch (e) { say("quiz: " + e.message); }
    await wait(900);
  };
  S.quizfull = async function () { var g = D.querySelector("#quizOutput .x93-grow"); if (g) g.click(); else say("no grow button"); await wait(900); };
  S.ed = async function () { try { openWrite(); } catch (e) {} await wait(700); try { weNew(); } catch (e) { say("weNew: " + e.message); } await wait(1500); var d = D.getElementById("weDoc"); if (d) { d.focus(); D.execCommand("insertText", false, "The first line of my essay"); } await wait(500); };
  S.edmore = async function () { try { wpMore(); } catch (e) {} await wait(700); };
  S.edtype = async function () { var d = D.getElementById("weDoc"); d.focus(); var e = new InputEvent("beforeinput", { inputType: "insertText", data: " more", bubbles: true, cancelable: true }); d.dispatchEvent(e); D.execCommand("insertText", false, " more"); await wait(600); };
  S.edpick = async function () { var d = D.getElementById("weDoc"), r = D.createRange(); r.selectNodeContents(d.querySelector(".we-p") || d); var g = getSelection(); g.removeAllRanges(); g.addRange(r); D.dispatchEvent(new Event("selectionchange")); await wait(900); };
  S.edfile = async function () { var b = D.elementFromPoint(27, (W.CK.sat || 0) + 27); b = b && b.closest("button"); if (b) b.click(); else try { we58File(); } catch (e) {} await wait(1200); };
  S.note = async function () { var c = D.querySelector(".x99-chip"); say("chip " + (c && !c.hidden && c.getClientRects().length ? "shown" : "hidden") + ", More " + (D.getElementById("wePhoneMore") && !D.getElementById("wePhoneMore").hidden ? "open" : "closed")); };
  // what a finger meets: buttons under 44 by 44 (a link inside words left out), and whether the page is wider than the screen
  S.measure = async function (n) {
    var small = [], W0 = innerWidth;
    W.$$("button, a[href], [role=button], [role=tab], input:not([type=hidden]), select, summary").forEach(function (e) {
      if (!seen(e)) return; var r = e.getBoundingClientRect(); if (r.right < 0 || r.left > W0 || r.bottom < 0 || r.top > innerHeight) return;
      if (e.tagName === "A" && e.closest("p, li")) return;
      if (r.width < 43.5 || r.height < 43.5) small.push((e.getAttribute("aria-label") || e.textContent || e.tagName).trim().slice(0, 24) + " " + Math.round(r.width) + "x" + Math.round(r.height));
    });
    say((n || "screen") + ": wider than the screen " + (D.documentElement.scrollWidth > W0 + 1 ? "YES " + D.documentElement.scrollWidth : "no") + "; under 44: " + small.length + (small.length ? " (" + small.slice(0, 12).join(", ") + ")" : ""));
  };
  S.tools = async function () { switchTab("tools"); await wait(900); };
  // a phone that used 12.0: 60 saved messages, Book cover, French, and some saved choices; after opening, all still there
  S.old = async function () {
    var l = []; for (var i = 0; i < 30; i++) { l.push({ role: "user", content: "Question gardée " + i, at: Date.now() - 9e6 + i * 1e5 }); l.push({ role: "assistant", content: "Réponse gardée " + i + ", avec quelques mots de plus.", at: Date.now() - 9e6 + i * 1e5 + 5e4 }); }
    var keep = { "mc_chats_7": JSON.stringify({ remy: l, cite: [] }), "mc_remy_cat": "study", "mc_home70_7": JSON.stringify({ order: ["start", "tiles", "book", "tools", "study"], off: {}, tools: null }) };
    Object.keys(keep).forEach(function (k) { localStorage.setItem(k, keep[k]); });
    setRemySubmode("chat"); await wait(700); try { remyChatHistory.length = 0; restoreChats(); } catch (e) { say("restore: " + e.message); } await wait(1500);
    var same = Object.keys(keep).filter(function (k) { return k === "mc_chats_7" ? JSON.parse(localStorage.getItem(k) || "{}").remy.length === 60 : localStorage.getItem(k) === keep[k]; });
    say("old data: " + remyChatHistory.length + " messages in Ramz, " + same.length + " of 3 saved items as they were, look " + (D.documentElement.getAttribute("data-design") || "?") + ", language " + (D.documentElement.lang || "?"));
  };
  // open one of the app's own pages by its function's name (openChats, openMemory, openAIIdeas, openQuizzes, openQuizSetup, openAITools ...)
  S.call = async function (n) { var a = n.split(":"), f = a.shift(); try { W[f].apply(W, a); } catch (e) { say(f + ": " + e.message); } await wait(1200); };
  // with a mouse over the newest answer's first part: the bar at its corner (laptop)
  S.hov = async function () { var a = W.$$("#remyChatMessages article.rzc-a"), p = a.length && a[a.length - 1].querySelector(".rzc-p"); if (!p) return say("hov: no answer"); p.scrollIntoView({ block: "center" }); await wait(300); p.dispatchEvent(new MouseEvent("mouseover", { bubbles: true, clientX: 10, clientY: 10 })); await wait(600); };
  // more pages, made up: slides, a mind map, a writing answer, Ramz's list, a long press (BEGIN more)
  S.slides = async function () {
    openAITool('summarize'); await wait(1200); try{ await ((W.part ? W.part('study') : 0)); }catch(e){} await wait(300);
    try { setRemySubmode('slides'); } catch(e){ say('submode '+e.message); }
    await wait(500);
    var sl=[{kind:'cover',header:'How plants make food'},{header:'Light',bullets:['Sunlight reaches the leaf','Chlorophyll takes in red and blue light','Water is split and oxygen leaves']},{header:'Sugar',bullets:['Carbon dioxide comes in through the stomata','The Calvin cycle builds glucose','Glucose feeds the plant']},{header:'Why it matters',bullets:['Almost all food starts here','It puts oxygen in the air']},{kind:'thanks',header:'Thank you'}];
    try { summarySlidesData=sl; summaryDeckTitle='How plants make food'; document.getElementById('summarizeBulletList').innerHTML=sl.map(_summarySlideHtml).join(''); document.getElementById('summarizeOutput').style.display='block'; document.getElementById('summaryQuizBtn').style.display='block'; } catch(e){ say('slides '+e.message); }
    await wait(900); var o=document.getElementById('summarizeOutput'); o&&o.scrollIntoView({block:'start'}); await wait(700);
  };
  S.mind = async function () {
    openAITool('summarize'); await wait(1200); try{ await ((W.part ? W.part('study') : 0)); }catch(e){} await wait(300);
    try { setRemySubmode('slides'); setSumKind('map'); } catch(e){ say('kind '+e.message); }
    try { notesData={kind:'map',name:'Mind map',title:'Photosynthesis',notes:'- Light stage\n  - Water is split\n  - ATP is made\n- Sugar stage\n  - Carbon is fixed\n  - Glucose is built\n- What it needs\n  - Light\n  - Carbon dioxide\n  - Water'}; _notesRender(); } catch(e){ say('notes '+e.message); }
    await wait(1200); var o=document.getElementById('notesOutput'); o&&o.scrollIntoView({block:'start'}); await wait(700);
  };
  S.write = async function () {
    openAITool('write'); await wait(1400);
    try { citeChatHistory=[{role:'user',content:'Write 300 words on why sleep helps memory, APA 7'},{role:'assistant',content:'',sections:[{level:1,number:'1',heading:'Sleep and memory',text:'Sleep helps the brain keep what it learned during the day (Walker, 2017). During deep sleep, new memories move from the hippocampus to the cortex, where they last longer.'},{level:2,number:'1.1',heading:'What happens at night',text:'In the first hours of sleep the brain replays the day. Students who slept after studying recalled more words the next morning than students who stayed awake (Rasch & Born, 2013).'}],references:[{apa:'Rasch, B., & Born, J. (2013). About sleep\u2019s role in memory. Physiological Reviews, 93(2), 681\u2013766.'},{apa:'Walker, M. (2017). Why we sleep. Scribner.'}]}]; renderCiteChatMessages(); } catch(e){ say('write '+e.message); }
    await wait(1500);
  };
  S.list = async function () {
    await wait(1200); try { rzPanel(true); } catch(e){ say('list '+e.message); } await wait(1200);
  };
  S.press = async function () {
    await wait(1500); var m=document.querySelectorAll('#remyChatMessages .rzc-p'); var el=m[m.length-1]; if(!el){say('no answer');} else { var r=el.getBoundingClientRect(); el.dispatchEvent(new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:r.left+40,clientY:r.top+30})); } await wait(1200);
  };
  S.exam = async function () {
    openAITool('quiz'); await wait(900); try { await (W.part ? W.part('study') : 0); } catch (e) {} await wait(300);
    try { quizGeneratedData = { questions: JSON.parse(JSON.stringify(QUIZ)), title: 'Photosynthesis', audience: 'students', kind: 'mixed' }; studyExamSetup(); await wait(600); exSet.per = 60; studyExamStart(); } catch (e) { say('exam ' + e.message); }
    await wait(1400);
  };
  S.examsetup = async function () {
    openAITool('quiz'); await wait(900); try { await (W.part ? W.part('study') : 0); } catch (e) {} await wait(300);
    try { quizGeneratedData = { questions: JSON.parse(JSON.stringify(QUIZ)), title: 'Photosynthesis', audience: 'students', kind: 'mixed' }; studyExamSetup(); } catch (e) { say('exam ' + e.message); }
    await wait(1200);
  };
  S.plus = async function () { await wait(900); try { aiAttach(); } catch (e) { say('plus ' + e.message); } await wait(1000); };
  S.jump = async function () {
    await wait(1500);
    function pick() { var best = null, bd = 1e9; D.querySelectorAll('#remyChatMessages .rzc-p').forEach(function (p) { var r = p.getBoundingClientRect(); var d = Math.abs(r.top - innerHeight * 0.4); if (r.height > 0 && d < bd) { bd = d; best = p; } }); return best; }
    var p = pick(); if (!p) return say('no jump: no message'); var out = [], y = function () { return p.getBoundingClientRect().top; };
    var more = [].filter.call(D.querySelectorAll('#aiComposer button, #rz3Row button'), function (b) { return /^More/.test(b.textContent.trim()) && b.getClientRects().length; })[0];
    if (more) { var y0 = y(); more.click(); await wait(900); out.push('More opens ' + (y() - y0).toFixed(1)); var fw = [].filter.call(D.querySelectorAll('#aiComposer button, #rz3Row button'), function (b) { return b.getAttribute('aria-expanded') === 'true' && b.getClientRects().length; })[0]; if (fw) { var t = fw.textContent.trim(); y0 = y(); fw.click(); await wait(900); var still = D.querySelector('#rz3Row.rz3-all'); out.push('"' + t.slice(0, 8) + '" closes ' + (y() - y0).toFixed(1) + (still ? ' (still open)' : '')); } else out.push('no Fewer'); } else out.push('More not shown');
    var ti = D.getElementById('remyInput');
    if (ti && D.querySelector('#rz3Row:not([hidden])')) { var y2 = y(); ti.value = 'a'; ti.dispatchEvent(new Event('input', { bubbles: true })); await wait(900); var gone = !!D.querySelector('#rz3Row[hidden]'); out.push('row ' + (gone ? 'goes' : 'stays') + ' while typing ' + (y() - y2).toFixed(1)); y2 = y(); ti.value = ''; ti.dispatchEvent(new Event('input', { bubbles: true })); await wait(900); out.push('row back ' + (y() - y2).toFixed(1)); }
    var inp = D.getElementById('remyInput'), vv = W.visualViewport, h0 = vv ? vv.height : innerHeight;
    if (inp) { var y1 = y(); inp.focus(); await wait(1500); var h1 = vv ? vv.height : innerHeight; out.push('keyboard up (seen ' + Math.round(h0 - h1) + ' px) ' + (y() - y1).toFixed(1)); inp.blur(); await wait(1200); out.push('keyboard down ' + (y() - y1).toFixed(1)); }
    say('no jump: ' + out.join(' | '));
  };
  S.top = async function () {
    await wait(1800);
    var W=document.documentElement.clientWidth, top=document.querySelector('#screen-ai .ai-top'), out=[];
    if(!top){ say('no top row'); } else {
     var bs=[].filter.call(top.querySelectorAll('button, a'),function(b){return b.getClientRects().length && getComputedStyle(b).visibility!=='hidden'});
     var bad=[], rs=bs.map(function(b){var r=b.getBoundingClientRect(); var n=(b.getAttribute('aria-label')||b.title||b.textContent||'').trim().slice(0,14); if(r.left<-0.5||r.right>W+0.5) bad.push(n+' '+Math.round(r.left)+'..'+Math.round(r.right)); return {n:n,r:r};});
     var ov=[]; for(var i=0;i<rs.length;i++)for(var j=i+1;j<rs.length;j++){var a=rs[i].r,b=rs[j].r; if(a.width&&b.width&&a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1&&!rs[i].n.includes(rs[j].n)&&!rs[j].n.includes(rs[i].n)) ov.push(rs[i].n+'/'+rs[j].n);}
     var home=rs.filter(function(x){return /^Home$/i.test(x.n)})[0];
     var nm=top.querySelector('.rz77-name'); var cut=nm&&nm.scrollWidth>nm.clientWidth+1;
     say('width '+W+' size '+(document.documentElement.getAttribute('data-text')||document.documentElement.getAttribute('data-text-vp')||'standard')+': Home '+(home?Math.round(home.r.left)+'..'+Math.round(home.r.right):'not found')+' | outside: '+(bad.join(', ')||'none')+' | overlap: '+(ov.join(', ')||'none')+' | name cut: '+(cut?'yes':'no'));
    }
  };
  S.contrast = async function () {
    await wait(1500);
    function rgb(s){var m=s.match(/rgba?\(([^)]+)\)/); if(!m) return null; var p=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return {r:p[0],g:p[1],b:p[2],a:p.length>3?p[3]:1};}
    function lum(c){return [c.r,c.g,c.b].map(function(v){v/=255; return v<=0.03928?v/12.92:Math.pow((v+0.055)/1.055,2.4)}).reduce(function(s,v,i){return s+v*[0.2126,0.7152,0.0722][i]},0);}
    function mix(top,bot){var a=top.a; return {r:top.r*a+bot.r*(1-a),g:top.g*a+bot.g*(1-a),b:top.b*a+bot.b*(1-a),a:1};}
    function bgOf(el){var layers=[]; for(var n=el;n&&n.nodeType===1;n=n.parentElement){var cs=getComputedStyle(n); var c=rgb(cs.backgroundColor); if(cs.backgroundImage&&cs.backgroundImage!=='none'&&!/gradient/.test(cs.backgroundImage)) return {img:1}; if(c&&c.a>0){layers.push(c); if(c.a>=0.99) break;}} var b={r:255,g:255,b:255,a:1}; for(var i=layers.length-1;i>=0;i--) b=mix(layers[i],b); return b;}
    var root=document.getElementById('screen-ai')||document.body, bad=[], n=0, img=0, seen={};
    var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT); var t;
    while((t=w.nextNode())){ var s=t.nodeValue.trim(); if(s.length<2) continue; var el=t.parentElement; if(!el||!el.getClientRects().length) continue; var r=el.getBoundingClientRect(); if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth) continue; var cs=getComputedStyle(el); if(cs.visibility==='hidden'||parseFloat(cs.opacity)<0.2) continue;
     var fg=rgb(cs.color); if(!fg) continue; var bg=bgOf(el); if(bg.img){img++; continue;} fg=mix(fg,bg); var L1=lum(fg),L2=lum(bg), k=(Math.max(L1,L2)+0.05)/(Math.min(L1,L2)+0.05); var big=parseFloat(cs.fontSize)>=18.6||(parseFloat(cs.fontSize)>=14&&parseInt(cs.fontWeight)>=700); n++;
     if(k<(big?3:4.5)){var key=s.slice(0,24); if(!seen[key]){seen[key]=1; bad.push('"'+key+'" '+k.toFixed(2));}} }
    say('contrast: '+n+' lines read, '+img+' over a picture, under the mark: '+(bad.length?bad.slice(0,12).join(' ; ')+(bad.length>12?' ; and '+(bad.length-12)+' more':''):'none'));
  };
  S.names = async function () {
    await wait(1500);
    var places="#screen-ai, #x93Full, #rzPanel, #aiMorePop, #studySession, #examSession, .modal-backdrop[style*=flex], .modal-backdrop[style*=block]";
    var seen={};
    [].forEach.call(document.querySelectorAll(places),function(p){ [].forEach.call(p.querySelectorAll("button, a[href], input, select, textarea, [role=tab], [role=option], [role=menuitem], option"),function(e){ if(!(e.offsetWidth||e.tagName==='OPTION')) return; var k=(e.getAttribute("aria-label")||e.textContent||e.placeholder||e.type||e.tagName).replace(/\s+/g," ").trim().slice(0,34); if(k) seen[k]=1; }); });
    window.__names=Object.keys(seen).sort(); say('names '+window.__names.length+': '+window.__names.join(' | '));
  };
  S.row2 = async function () {
    await wait(1500);
    var top=document.querySelector('#screen-ai .ai-top'), W=document.documentElement.clientWidth, out=[];
    var items=[].filter.call(top.querySelectorAll('button, .rz77-name, .rz77-way, .x93-busy'),function(e){return e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden'});
    var rs=items.map(function(e){var r=e.getBoundingClientRect(); return {e:e,n:(e.className&&/rz77-(name|way)|x93-busy/.test(e.className)?(e.className.match(/rz77-\w+|x93-busy/)[0]+':'+e.textContent.trim().slice(0,18)):(e.getAttribute('aria-label')||e.textContent).trim().slice(0,12)),r:r};});
    var ov=[]; for(var i=0;i<rs.length;i++)for(var j=i+1;j<rs.length;j++){var a=rs[i],b=rs[j]; if(a.e.contains(b.e)||b.e.contains(a.e)) continue; var A=a.r,B=b.r; if(A.width&&B.width&&A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1) ov.push(a.n+' / '+b.n);}
    var cut=[].filter.call(top.querySelectorAll('.rz77-name, .rz77-way'),function(e){return e.scrollWidth>e.clientWidth+1}).map(function(e){return e.textContent.trim().slice(0,16)});
    var tb=top.getBoundingClientRect(), bar=document.querySelector('header.topbar'), br=bar&&bar.getClientRects().length&&getComputedStyle(bar).visibility!=='hidden'?bar.getBoundingClientRect():null;
    say('row: width '+W+' | overlap: '+(ov.join(', ')||'none')+' | cut: '+(cut.join(', ')||'none')+' | row top '+Math.round(tb.top)+(br?' bar foot '+Math.round(br.bottom):'')+' height '+Math.round(tb.height));
  };
  S.tables = async function () {
    await wait(1500);
    var out=[]; [].forEach.call(document.querySelectorAll('#remyChatMessages table'),function(t){ if(!t.getClientRects().length) return; var r=t.getBoundingClientRect(); var p=t.parentElement, sc=null; for(var n=p;n&&n.id!=='remyChatMessages';n=n.parentElement){var o=getComputedStyle(n).overflowX; if(o==='auto'||o==='scroll'){sc=n;break;}} var box=t.closest('.rzc-a, .rzc-p, .chat-bubble-assistant')||p; var b=box.getBoundingClientRect(); out.push('table '+Math.round(r.left)+'..'+Math.round(r.right)+' box '+Math.round(b.left)+'..'+Math.round(b.right)+(sc?' scroller '+sc.className.toString().slice(0,18)+' '+sc.scrollWidth+'/'+sc.clientWidth:' no scroller')+' clip '+getComputedStyle(box).overflowX); });
    say('tables: '+(out.join(' ; ')||'none'));
  };
  S.tray = async function () {
    await wait(1500);
    var dn=document.getElementById('rzcDown'); if(dn&&!dn.hidden&&dn.getClientRects().length){ dn.click(); await wait(1200); }
    var m=[].filter.call(document.querySelectorAll('#rz3Row button'),function(b){return b.getAttribute('aria-expanded')==='false'&&b.getClientRects().length})[0]; if(!m) return say('tray: no More');
    m.click(); await wait(1000);
    var r=document.getElementById('rz3Row'), rr=r.getBoundingClientRect(), p=document.getElementById('aiRemyPanel'), top=document.querySelector('#screen-ai .ai-top').getBoundingClientRect();
    var chips=[].filter.call(r.querySelectorAll('button'),function(b){return b.getClientRects().length});
    r.scrollTop=r.scrollHeight; await wait(300);
    var last=chips[chips.length-1], lr=last.getBoundingClientRect();
    var seen=rr.top-top.bottom;
    say('tray: '+chips.length+' buttons, tray '+Math.round(rr.top)+'-'+Math.round(rr.bottom)+' ('+Math.round(rr.height)+'), scrolls '+r.scrollHeight+'/'+r.clientHeight+', last "'+last.textContent.trim().slice(0,10)+'" '+Math.round(lr.top)+'-'+Math.round(lr.bottom)+(lr.bottom<=rr.bottom+1&&lr.top>=rr.top-1?' reachable':' NOT reachable')+' | answer in sight above the tray: '+Math.round(seen)+' of '+Math.round(innerHeight));
  };
  // (END more)
  // which letters are really drawn: every face Ramz uses, whether it loaded, and every element with words in Ramz's places
  S.letters = async function (n) {
    // words in the three other scripts, in Ramz's letters, so their files are fetched when they are needed
    var pr = D.createElement("p"); pr.id = "ckProbe"; pr.style.cssText = "position:fixed;left:0;bottom:0;opacity:.01;font-family:var(--rz-font)"; pr.textContent = "مرحبا بك في رامز · नमस्ते, आपका स्वागत है · 你好，欢迎 · ăēīőű"; (D.getElementById("screen-ai") || D.body).appendChild(pr);
    await wait(1500); await D.fonts.ready; await wait(400);
    var faces = []; D.fonts.forEach(function (f) { if (/^"?Ramz/.test(f.family)) faces.push(f.family.replace(/"/g, "") + " " + f.weight + (f.style === "italic" ? " italic" : "") + " " + f.status); });
    var places = "#screen-ai, #x93Full, #rzPanel, #aiMorePop, #chatsBackdrop, #memoryBackdrop, #aiIdeasBackdrop, #quizzesBackdrop, #quizSetupBackdrop, #aiToolsBackdrop, #studySession, #examBackdrop, #examSession";
    var bad = [], seen = 0;
    W.$$(places.split(", ").map(function (p) { return p + " *"; }).join(", ")).forEach(function (e) {
      if (!e.offsetWidth || ![].some.call(e.childNodes, function (c) { return c.nodeType === 3 && c.textContent.trim(); })) return;
      if (e.closest(".rz-hand, .rzc-paper, .rzc-ta, .rzc-code, code, pre, #ckProbe")) return; seen++;
      var ff = getComputedStyle(e).fontFamily; if (!/^"?Ramz"?/.test(ff)) bad.push((e.id || e.className || e.tagName).toString().slice(0, 28) + ": " + ff.slice(0, 30));
    });
    var c = D.createElement("canvas").getContext("2d"), w = function (f) { c.font = f; return c.measureText("Delete all chats 10 messages 9:40 2,050").width.toFixed(1); };
    pr.remove();
    say((n || "letters") + ": faces " + faces.join(", ") + " | elements " + seen + ", not Ramz " + bad.length + (bad.length ? " (" + bad.slice(0, 6).join("; ") + ")" : "") + " | width Ramz " + w("400 17px Ramz") + " vs Manrope " + w('400 17px "Ramz Wait"'));
  };
  // press what a selector names (a word after "|" picks by its text)
  S.tap = async function (n) { var a = n.split("|"); if (!W.tap(a[0], a[1])) say("tap: nothing at " + n); await wait(900); };
  // the longest modes under Ramz's name, in the page's language: beside the name or under it, the arrow kept, nothing cut
  S.modes = async function () {
var W={en:["Chat","Mind map","Exam questions","Research · Manual"],es:["Mapa mental","Preguntas de examen"],fr:["Carte mentale","Questions d’examen"],pt:["Mapa mental","Questões de prova"],ar:["خريطة ذهنية","أسئلة الامتحان"],zh:["思维导图","考试题"],hi:["माइंड मैप","परीक्षा के प्रश्न"]};
var g=document.documentElement.lang||'en',l=W[g]||W.en,out=[];var w=document.getElementById('rz77Way');var t=document.querySelector('#screen-ai .ai-top .ai-top-title.rz77'),nb=document.getElementById('aiNewBtn');
for(var i=0;i<l.length;i++){w.textContent=l[i];await wait(300);var lk=t.querySelector('.rz77-lock'),ch=t.querySelector('.x93-hchev'),tr=t.getBoundingClientRect(),cr=ch.getBoundingClientRect(),br=nb.getBoundingClientRect(),wr=w.getBoundingClientRect();var rtl=getComputedStyle(t).direction=='rtl';var clear=rtl?(cr.left-br.right):(br.left-cr.right);out.push(l[i]+': two='+lk.classList.contains('rz3-two')+(lk.classList.contains('rz3-tight')?' tight':'')+(lk.classList.contains('rz3-wrap')?' WRAP':'')+' '+getComputedStyle(w).fontSize+' arrow '+Math.round(cr.width)+' gap to button '+Math.round(clear)+' cut='+(w.scrollWidth>w.clientWidth+1))}
say(g+' '+innerWidth+': '+out.join(' | '));
  };
  // the tree of an element (a selector after "tree:"), to see what it is made of
  S.tree = async function (n) { var q = D.querySelector(n || "#quizOutput"); if (!q) return say("tree: none"); var out = []; (function walk(e, d) { if (d > 6) return; [].forEach.call(e.children, function (c) { if (c.tagName === "svg" || c.tagName === "LABEL") return; var t = c.children.length ? "" : (c.textContent || "").trim().slice(0, 24), cs = getComputedStyle(c); out.push(Array(d + 1).join(".") + c.tagName.toLowerCase() + (c.id ? "#" + c.id : "") + (typeof c.className === "string" && c.className.trim() ? "." + c.className.trim().replace(/\s+/g, ".") : "") + (cs.display === "none" ? " [none]" : "") + (t ? " \"" + t + "\"" : "")); walk(c, d + 1); }); })(q, 0); say(out.join(" ~ ")); };
  // the boxes of elements (selectors joined by "|"), to line things up
  S.rects = async function (n) { var out = []; (n || "").split("|").forEach(function (q) { var e = D.querySelector(q); if (!e) return out.push(q + " none"); var r = e.getBoundingClientRect(), c = getComputedStyle(e); out.push(q + " " + Math.round(r.left) + "," + Math.round(r.top) + " " + Math.round(r.width) + "x" + Math.round(r.height) + " pad " + c.paddingLeft + "/" + c.paddingRight + " max " + c.maxWidth); }); say("rects " + innerWidth + ": " + out.join(" || ")); };
  // every button, field and choice on what is open now, by name, to compare one version with another
  S.count = async function (n) {
    var open = W.$$(".modal-backdrop").filter(function (b) { return b.style.display === "flex" || b.style.display === "block"; })[0] || D.getElementById("screen-ai");
    var l = [].slice.call(open.querySelectorAll("button, a[href], input, select, textarea, [role=tab], [role=option], option")).filter(function (e) { return e.offsetWidth || e.tagName === "OPTION"; })
      .map(function (e) { return (e.getAttribute("aria-label") || e.textContent || e.placeholder || e.type || e.tagName).replace(/\s+/g, " ").trim().slice(0, 30); });
    say((n || "count") + " " + l.length + ": " + l.join(" | "));
  };
  // where the top row's buttons stand, from each edge, and where their signs stand
  S.edges = async function (n) {
    var open = W.$$(".modal-backdrop").filter(function (b) { return b.style.display === "flex"; })[0], h = open && open.querySelector(".modal-head"); if (!h) return say("edges: none");
    var bs = [].slice.call(h.querySelectorAll("button, a")).filter(function (b) { return b.offsetWidth; }), W0 = innerWidth;
    say((n || "edges") + ": " + bs.map(function (b) { var r = b.getBoundingClientRect(), s = b.querySelector("svg"), q = s ? s.getBoundingClientRect() : r; return (b.getAttribute("aria-label") || "?") + " box " + Math.round(r.left) + "-" + Math.round(W0 - r.right) + " size " + Math.round(r.width) + "x" + Math.round(r.height) + " sign " + Math.round(q.left) + "-" + Math.round(W0 - q.right); }).join(" ; "));
  };
  // made-up results for the pages that need Ramz's writing, with no call to the server
  S.madeup = async function (n) {
    try {
      if (n === "slides") {
        setRemySubmode("slides"); await wait(600);
        var inp = D.getElementById("summarizeInput"); if (inp) inp.value = "Osmosis: water moves through a partly open membrane from a weaker solution to a stronger one.";
        summarySlidesData = [
          { kind: "cover", header: "Osmosis" },
          { header: "What osmosis is", bullets: ["Water moves through a membrane", "From a weaker solution to a stronger one", "No energy from the cell"] },
          { header: "The potato test", bullets: ["A slice in very salty water goes soft", "Water leaves the potato's cells"] },
          { header: "Osmosis and diffusion", sections: [{ subheading: "Osmosis", points: ["Water only", "Needs a membrane"] }, { subheading: "Diffusion", points: ["Any small particle", "No membrane needed"] }] },
          { kind: "thanks", header: "Thank you" }
        ];
        summaryDeckTitle = "Osmosis"; summaryExportedBlob = null;
        D.getElementById("summaryPreviewBtn").style.display = "none"; D.getElementById("summaryStudioBtn").style.display = "none"; D.getElementById("summaryQuizBtn").style.display = "block";
        D.getElementById("summarizeBulletList").innerHTML = summarySlidesData.map(_summarySlideHtml).join("");
        D.getElementById("summarizeOutput").style.display = "block";
      } else if (n === "map") {
        try { remyUseOption("mindmap"); } catch (e) { say("mindmap: " + e.message); } await wait(900);
        notesData = { kind: "map", name: "Mind map", title: "Osmosis", notes: "- Osmosis\n  - What it needs\n    - A membrane\n    - Two strengths\n  - Where you see it\n    - Roots taking in water\n    - A potato in salty water\n  - Compared with diffusion\n    - Water only\n    - No energy used\n  - Words to know\n    - Solution\n    - Membrane" };
        notesSource = "Osmosis notes"; _notesRender();
      } else if (n === "write") {
        try { openAITool("write"); } catch (e) { say("write: " + e.message); } await wait(900);
        citeChatHistory.length = 0;
        citeChatHistory.push({ role: "user", content: "Write a short paragraph on why plant cells don't burst in pure water." });
        citeChatHistory.push({ role: "assistant", sections: [{ level: 1, number: "1", heading: "Why plant cells don't burst", text: "When a plant cell sits in pure water, water moves in by osmosis and the cell swells [1]. Its wall presses back until no more water can enter, so the cell stays firm instead of bursting [2]. An animal cell has no wall, which is why it can swell and burst in the same water [1]." }],
          references: [{ text: "Example, A. (2024). Water in plant cells. Example Journal of Biology, 12(3), 45–52.", url: "https://example.org/water-in-plant-cells" }, { text: "Sample, B. (2023). Why red blood cells burst. Example Reviews, 8, 101–110.", url: "https://example.org/red-blood-cells" }] });
        renderCiteChatMessages();
      }
      say("madeup " + n + " ok");
    } catch (e) { say("madeup " + n + ": " + e.message); }
    await wait(900);
  };
  // what could hold the page still: lock classes, overflow, touch-action, what lies over the middle of the screen
  S.lock = async function (n) {
    await wait(400);
    var H0 = D.documentElement, B = D.body, se = D.scrollingElement || H0, cs = function (e) { return getComputedStyle(e); };
    var locks = [].filter.call(H0.classList, function (c) { return /fix|open|stage|full|lock|menu|sheet|press|modal|notif|d70|rzkb|kb|no-scroll|b50|mini/.test(c); });
    var over = [], W0 = innerWidth, H1 = innerHeight;
    [[0.5, 0.35], [0.5, 0.6], [0.3, 0.8]].forEach(function (p) { var x = W0 * p[0], y = H1 * p[1], e = D.elementFromPoint(x, y); if (!e) return over.push("none"); var scr = e.closest(".screen"), pg = scr ? scr.id : (e.closest("[id]") || {}).id; over.push(Math.round(y) + ":" + e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + "." + String(e.className).split(" ")[0] + " in " + pg); });
    var back = [].filter.call(D.querySelectorAll(".modal-backdrop, dialog[open], [role=dialog]:not([hidden]), .sh70:not([hidden]), .x99-dim, .x93-dim, #rzPanel:not([hidden])"), function (e) { var c = cs(e); return c.display !== "none" && c.visibility !== "hidden" && e.getClientRects().length; }).map(function (e) { var c = cs(e); return (e.id || e.className) + " op " + c.opacity + " pe " + c.pointerEvents; });
    var act = (D.querySelector(".screen.active") || {}).id;
    var y0 = se.scrollTop; se.scrollTop = y0 + 120; var moved = se.scrollTop - y0; se.scrollTop = y0;
    say((n || "lock") + ": screen " + act + " | classes " + locks.join(",") + " | html " + cs(H0).overflowY + "/" + cs(H0).touchAction + " body " + cs(B).overflowY + "/" + cs(B).position + "/" + cs(B).touchAction + " top " + B.style.top + " | scroll room " + (se.scrollHeight - se.clientHeight) + " moved " + moved + " | over " + over.join(" ; ") + " | open " + (back.join(" ; ") || "none"));
  };
  // a finger's press on a row, as an iPhone sends it: the click lands on the row's hx label, not on the row
  S.hxtap = async function (txt) {
    var rows = [].slice.call(D.querySelectorAll("#screen-you button, #screen-you [role=button]")).filter(function (b) { return b.getClientRects().length && (b.textContent || "").indexOf(txt) >= 0; });
    var b = rows[0]; if (!b) return say("hxtap: no row " + txt);
    b.scrollIntoView({ block: "center" }); await wait(200);
    var l = b.querySelector(":scope > label[data-hx]"), r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, top = D.elementFromPoint(x, y);
    var o = { bubbles: true, cancelable: true, clientX: x, clientY: y, pointerType: "touch", button: 0 };
    top.dispatchEvent(new PointerEvent("pointerdown", o)); top.dispatchEvent(new PointerEvent("pointerup", o)); top.dispatchEvent(new MouseEvent("click", o));
    await wait(900);
    var vis = [].filter.call(D.querySelectorAll(".sh70:not([hidden]), .modal-backdrop, dialog[open], .x99-page, [role=dialog]"), function (e) { var c = getComputedStyle(e); if (c.display === "none" || c.visibility === "hidden" || !e.getClientRects().length) return false; var q = e.getBoundingClientRect(); return q.bottom > 0 && q.top < innerHeight && q.right > 0 && q.left < innerWidth && +c.opacity > 0.05; }).map(function (e) { return e.id || e.className.split(" ")[0]; });
    say("hxtap " + txt + ": label " + (l ? "yes" : "no") + " top " + top.tagName.toLowerCase() + "." + String(top.className).split(" ")[0] + " | opened " + (vis.join(",") || "nothing") + " | screen " + (D.querySelector(".screen.active") || {}).id);
  };
  S.closeall = async function () { try { D.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); } catch (e) {} await wait(500); };
  // every button, field and choice on what is open now, by name, to compare one version with another
  S.count = async function (n) {
    var open = W.$$(".modal-backdrop").filter(function (b) { return b.style.display === "flex" || b.style.display === "block"; })[0] || D.getElementById("screen-ai");
    var l = [].slice.call(open.querySelectorAll("button, a[href], input, select, textarea, [role=tab], [role=option], option")).filter(function (e) { return e.offsetWidth || e.tagName === "OPTION"; })
      .map(function (e) { return (e.getAttribute("aria-label") || e.textContent || e.placeholder || e.type || e.tagName).replace(/\s+/g, " ").trim().slice(0, 30); });
    say((n || "count") + " " + l.length + ": " + l.join(" | "));
  };
  // where the top row's buttons stand, from each edge, and where their signs stand
  S.edges = async function (n) {
    var open = W.$$(".modal-backdrop").filter(function (b) { return b.style.display === "flex"; })[0], h = open && open.querySelector(".modal-head"); if (!h) return say("edges: none");
    var bs = [].slice.call(h.querySelectorAll("button, a")).filter(function (b) { return b.offsetWidth; }), W0 = innerWidth;
    say((n || "edges") + ": " + bs.map(function (b) { var r = b.getBoundingClientRect(), s = b.querySelector("svg"), q = s ? s.getBoundingClientRect() : r; return (b.getAttribute("aria-label") || "?") + " box " + Math.round(r.left) + "-" + Math.round(W0 - r.right) + " size " + Math.round(r.width) + "x" + Math.round(r.height) + " sign " + Math.round(q.left) + "-" + Math.round(W0 - q.right); }).join(" ; "));
  };
  // made-up results for the pages that need Ramz's writing, with no call to the server
  S.madeup = async function (n) {
    try {
      if (n === "slides") {
        setRemySubmode("slides"); await wait(600);
        var inp = D.getElementById("summarizeInput"); if (inp) inp.value = "Osmosis: water moves through a partly open membrane from a weaker solution to a stronger one.";
        summarySlidesData = [
          { kind: "cover", header: "Osmosis" },
          { header: "What osmosis is", bullets: ["Water moves through a membrane", "From a weaker solution to a stronger one", "No energy from the cell"] },
          { header: "The potato test", bullets: ["A slice in very salty water goes soft", "Water leaves the potato's cells"] },
          { header: "Osmosis and diffusion", sections: [{ subheading: "Osmosis", points: ["Water only", "Needs a membrane"] }, { subheading: "Diffusion", points: ["Any small particle", "No membrane needed"] }] },
          { kind: "thanks", header: "Thank you" }
        ];
        summaryDeckTitle = "Osmosis"; summaryExportedBlob = null;
        D.getElementById("summaryPreviewBtn").style.display = "none"; D.getElementById("summaryStudioBtn").style.display = "none"; D.getElementById("summaryQuizBtn").style.display = "block";
        D.getElementById("summarizeBulletList").innerHTML = summarySlidesData.map(_summarySlideHtml).join("");
        D.getElementById("summarizeOutput").style.display = "block";
      } else if (n === "map") {
        try { remyUseOption("mindmap"); } catch (e) { say("mindmap: " + e.message); } await wait(900);
        notesData = { kind: "map", name: "Mind map", title: "Osmosis", notes: "- Osmosis\n  - What it needs\n    - A membrane\n    - Two strengths\n  - Where you see it\n    - Roots taking in water\n    - A potato in salty water\n  - Compared with diffusion\n    - Water only\n    - No energy used\n  - Words to know\n    - Solution\n    - Membrane" };
        notesSource = "Osmosis notes"; _notesRender();
      } else if (n === "write") {
        try { openAITool("write"); } catch (e) { say("write: " + e.message); } await wait(900);
        citeChatHistory.length = 0;
        citeChatHistory.push({ role: "user", content: "Write a short paragraph on why plant cells don't burst in pure water." });
        citeChatHistory.push({ role: "assistant", sections: [{ level: 1, number: "1", heading: "Why plant cells don't burst", text: "When a plant cell sits in pure water, water moves in by osmosis and the cell swells [1]. Its wall presses back until no more water can enter, so the cell stays firm instead of bursting [2]. An animal cell has no wall, which is why it can swell and burst in the same water [1]." }],
          references: [{ text: "Example, A. (2024). Water in plant cells. Example Journal of Biology, 12(3), 45–52.", url: "https://example.org/water-in-plant-cells" }, { text: "Sample, B. (2023). Why red blood cells burst. Example Reviews, 8, 101–110.", url: "https://example.org/red-blood-cells" }] });
        renderCiteChatMessages();
      }
      say("madeup " + n + " ok");
    } catch (e) { say("madeup " + n + ": " + e.message); }
    await wait(900);
  };
  // what could hold the page still: lock classes, overflow, touch-action, what lies over the middle of the screen
  S.lock = async function (n) {
    await wait(400);
    var H0 = D.documentElement, B = D.body, se = D.scrollingElement || H0, cs = function (e) { return getComputedStyle(e); };
    var locks = [].filter.call(H0.classList, function (c) { return /fix|open|stage|full|lock|menu|sheet|press|modal|notif|d70|rzkb|kb|no-scroll|b50|mini/.test(c); });
    var over = [], W0 = innerWidth, H1 = innerHeight;
    [[0.5, 0.35], [0.5, 0.6], [0.3, 0.8]].forEach(function (p) { var x = W0 * p[0], y = H1 * p[1], e = D.elementFromPoint(x, y); if (!e) return over.push("none"); var scr = e.closest(".screen"), pg = scr ? scr.id : (e.closest("[id]") || {}).id; over.push(Math.round(y) + ":" + e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + "." + String(e.className).split(" ")[0] + " in " + pg); });
    var back = [].filter.call(D.querySelectorAll(".modal-backdrop, dialog[open], [role=dialog]:not([hidden]), .sh70:not([hidden]), .x99-dim, .x93-dim, #rzPanel:not([hidden])"), function (e) { var c = cs(e); return c.display !== "none" && c.visibility !== "hidden" && e.getClientRects().length; }).map(function (e) { var c = cs(e); return (e.id || e.className) + " op " + c.opacity + " pe " + c.pointerEvents; });
    var act = (D.querySelector(".screen.active") || {}).id;
    var y0 = se.scrollTop; se.scrollTop = y0 + 120; var moved = se.scrollTop - y0; se.scrollTop = y0;
    say((n || "lock") + ": screen " + act + " | classes " + locks.join(",") + " | html " + cs(H0).overflowY + "/" + cs(H0).touchAction + " body " + cs(B).overflowY + "/" + cs(B).position + "/" + cs(B).touchAction + " top " + B.style.top + " | scroll room " + (se.scrollHeight - se.clientHeight) + " moved " + moved + " | over " + over.join(" ; ") + " | open " + (back.join(" ; ") || "none"));
  };
  // every button, field and choice on what is open now, by name, to compare one version with another
  S.count = async function (n) {
    var open = W.$$(".modal-backdrop").filter(function (b) { return b.style.display === "flex" || b.style.display === "block"; })[0] || D.getElementById("screen-ai");
    var l = [].slice.call(open.querySelectorAll("button, a[href], input, select, textarea, [role=tab], [role=option], option")).filter(function (e) { return e.offsetWidth || e.tagName === "OPTION"; })
      .map(function (e) { return (e.getAttribute("aria-label") || e.textContent || e.placeholder || e.type || e.tagName).replace(/\s+/g, " ").trim().slice(0, 30); });
    say((n || "count") + " " + l.length + ": " + l.join(" | "));
  };
  // where the top row's buttons stand, from each edge, and where their signs stand
  S.edges = async function (n) {
    var open = W.$$(".modal-backdrop").filter(function (b) { return b.style.display === "flex"; })[0], h = open && open.querySelector(".modal-head"); if (!h) return say("edges: none");
    var bs = [].slice.call(h.querySelectorAll("button, a")).filter(function (b) { return b.offsetWidth; }), W0 = innerWidth;
    say((n || "edges") + ": " + bs.map(function (b) { var r = b.getBoundingClientRect(), s = b.querySelector("svg"), q = s ? s.getBoundingClientRect() : r; return (b.getAttribute("aria-label") || "?") + " box " + Math.round(r.left) + "-" + Math.round(W0 - r.right) + " size " + Math.round(r.width) + "x" + Math.round(r.height) + " sign " + Math.round(q.left) + "-" + Math.round(W0 - q.right); }).join(" ; "));
  };
  // made-up results for the pages that need Ramz's writing, with no call to the server
  S.madeup = async function (n) {
    try {
      if (n === "slides") {
        setRemySubmode("slides"); await wait(600);
        var inp = D.getElementById("summarizeInput"); if (inp) inp.value = "Osmosis: water moves through a partly open membrane from a weaker solution to a stronger one.";
        summarySlidesData = [
          { kind: "cover", header: "Osmosis" },
          { header: "What osmosis is", bullets: ["Water moves through a membrane", "From a weaker solution to a stronger one", "No energy from the cell"] },
          { header: "The potato test", bullets: ["A slice in very salty water goes soft", "Water leaves the potato's cells"] },
          { header: "Osmosis and diffusion", sections: [{ subheading: "Osmosis", points: ["Water only", "Needs a membrane"] }, { subheading: "Diffusion", points: ["Any small particle", "No membrane needed"] }] },
          { kind: "thanks", header: "Thank you" }
        ];
        summaryDeckTitle = "Osmosis"; summaryExportedBlob = null;
        D.getElementById("summaryPreviewBtn").style.display = "none"; D.getElementById("summaryStudioBtn").style.display = "none"; D.getElementById("summaryQuizBtn").style.display = "block";
        D.getElementById("summarizeBulletList").innerHTML = summarySlidesData.map(_summarySlideHtml).join("");
        D.getElementById("summarizeOutput").style.display = "block";
      } else if (n === "map") {
        try { remyUseOption("mindmap"); } catch (e) { say("mindmap: " + e.message); } await wait(900);
        notesData = { kind: "map", name: "Mind map", title: "Osmosis", notes: "- Osmosis\n  - What it needs\n    - A membrane\n    - Two strengths\n  - Where you see it\n    - Roots taking in water\n    - A potato in salty water\n  - Compared with diffusion\n    - Water only\n    - No energy used\n  - Words to know\n    - Solution\n    - Membrane" };
        notesSource = "Osmosis notes"; _notesRender();
      } else if (n === "write") {
        try { openAITool("write"); } catch (e) { say("write: " + e.message); } await wait(900);
        citeChatHistory.length = 0;
        citeChatHistory.push({ role: "user", content: "Write a short paragraph on why plant cells don't burst in pure water." });
        citeChatHistory.push({ role: "assistant", sections: [{ level: 1, number: "1", heading: "Why plant cells don't burst", text: "When a plant cell sits in pure water, water moves in by osmosis and the cell swells [1]. Its wall presses back until no more water can enter, so the cell stays firm instead of bursting [2]. An animal cell has no wall, which is why it can swell and burst in the same water [1]." }],
          references: [{ text: "Example, A. (2024). Water in plant cells. Example Journal of Biology, 12(3), 45–52.", url: "https://example.org/water-in-plant-cells" }, { text: "Sample, B. (2023). Why red blood cells burst. Example Reviews, 8, 101–110.", url: "https://example.org/red-blood-cells" }] });
        renderCiteChatMessages();
      }
      say("madeup " + n + " ok");
    } catch (e) { say("madeup " + n + ": " + e.message); }
    await wait(900);
  };
  // every button, field and choice on what is open now, by name, to compare one version with another
  S.count = async function (n) {
    var open = W.$$(".modal-backdrop").filter(function (b) { return b.style.display === "flex" || b.style.display === "block"; })[0] || D.getElementById("screen-ai");
    var l = [].slice.call(open.querySelectorAll("button, a[href], input, select, textarea, [role=tab], [role=option], option")).filter(function (e) { return e.offsetWidth || e.tagName === "OPTION"; })
      .map(function (e) { return (e.getAttribute("aria-label") || e.textContent || e.placeholder || e.type || e.tagName).replace(/\s+/g, " ").trim().slice(0, 30); });
    say((n || "count") + " " + l.length + ": " + l.join(" | "));
  };
  // where the top row's buttons stand, from each edge, and where their signs stand
  S.edges = async function (n) {
    var open = W.$$(".modal-backdrop").filter(function (b) { return b.style.display === "flex"; })[0], h = open && open.querySelector(".modal-head"); if (!h) return say("edges: none");
    var bs = [].slice.call(h.querySelectorAll("button, a")).filter(function (b) { return b.offsetWidth; }), W0 = innerWidth;
    say((n || "edges") + ": " + bs.map(function (b) { var r = b.getBoundingClientRect(), s = b.querySelector("svg"), q = s ? s.getBoundingClientRect() : r; return (b.getAttribute("aria-label") || "?") + " box " + Math.round(r.left) + "-" + Math.round(W0 - r.right) + " size " + Math.round(r.width) + "x" + Math.round(r.height) + " sign " + Math.round(q.left) + "-" + Math.round(W0 - q.right); }).join(" ; "));
  };
  // for the picture: the words let go of the keyboard, the keyboard stays drawn, and the caret is drawn where it stood
  async function still() {
    var a = D.activeElement; if (!a || a === D.body) return; W.CKHOLD = true; var s = getSelection(), r = s.rangeCount ? s.getRangeAt(0) : null, b = null;
    if (r && a.isContentEditable) { if (r.collapsed) { b = r.getBoundingClientRect(); if (!b.height) { var p = r.startContainer.nodeType === 1 ? r.startContainer : r.startContainer.parentNode; b = p.getBoundingClientRect(); b = { left: b.left, top: b.top, height: Math.min(b.height, 22) }; } } }
    a.blur(); await wait(60);
    if (b && b.height) { var c = D.createElement("div"); c.style.cssText = "position:fixed;z-index:2147483647;pointer-events:none;width:2px;background:#2456b8;left:" + b.left + "px;top:" + b.top + "px;height:" + b.height + "px"; D.documentElement.appendChild(c); }
    else if (r && !r.collapsed) { s.removeAllRanges(); s.addRange(r); }
  }
  async function go() {
    await wait(700); await new Promise(function (ok) { addEventListener("message", function (e) { if (e.origin === location.origin && e.data && e.data.go) ok(); }); W.TELL({ ready: 1 }); }); W.focus();
    try { var n = (O.n || "").split(";").filter(Boolean); for (var i = 0; i < n.length; i++) { var a = n[i].split(":"); await S[a[0]](a.slice(1).join(":")); } if (W.CKJS) await W.CKJS(); } catch (e) { say("step failed: " + e.message + " " + (e.stack || "").split("\n")[1]); }
    await wait(300); await still();
    if (W.ERRS.length) say("errors: " + W.ERRS.slice(0, 6).join(" | ")); say("done", true);
  }
  if (D.readyState === "complete") go(); else addEventListener("load", go);
})();
