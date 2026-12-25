// Checks of Ramz's live chat (11.6). See README.md. Run all: node tests/chat/run.js   One group: node tests/chat/run.js quiz
// Prints PASS/FAIL lines and ALL PASS. Never weaken a check to make it pass: fix the app (AGENTS.md).
const fs = require('fs'), path = require('path');
const { open } = require('./harness');
const SHOTS = path.join(__dirname, 'shots'); fs.mkdirSync(SHOTS, { recursive: true });
let fails = 0, count = 0;
const say = (g) => (cond, msg, more) => { count++; console.log((cond ? 'PASS ' : 'FAIL ') + g + ': ' + msg + (cond || more === undefined ? '' : ' ' + JSON.stringify(more))); if (!cond) fails++; };
const G = {};

// an answer shows while it is written, in short parts, under a line that says each real step; nothing is drawn twice
G.write = async (ok) => {
  const c = await open(), { page } = c;
  await page.evaluate(() => { window.__see = { now: [], lens: [], shifts: 0 }; new PerformanceObserver((l) => l.getEntries().forEach((e) => { if (!e.hadRecentInput) window.__see.shifts += e.value; })).observe({ type: 'layout-shift' });
    window.__iv = setInterval(() => { const n = document.querySelector('.rzc-now-w'), a = document.querySelector('.rzc-on'); if (n && __see.now[__see.now.length - 1] !== n.textContent) __see.now.push(n.textContent); if (a) { const L = a.innerText.length; if (L !== __see.lens[__see.lens.length - 1]) __see.lens.push(L); } }, 15); });
  await c.type('how does photosynthesis work'); await page.press('#remyInput', 'Enter'); await page.waitForTimeout(80);
  ok(await page.evaluate(() => !!document.querySelector('.rzc-me .rzc-u') && !!document.querySelector('.rzc-now') && document.querySelectorAll('.rzc-ph-a i').length === 3), 'the question and what Ramz is doing show at once, over grey placeholder shapes');
  await page.waitForSelector('.rzc-on .rzc-p'); await page.evaluate(() => { document.querySelector('.rzc-on').__same = 1; document.querySelector('.rzc-on .rzc-p').__same = 1; });
  await c.idle(); const s = await page.evaluate(() => (clearInterval(__iv), __see));
  ok(s.now.join('|') === 'Reading your question|Thinking it through|Writing the answer', 'the line says each step the server took, in order', s.now);
  ok(s.lens.length >= 12 && s.lens.every((x, i) => !i || x >= s.lens[i - 1]), 'the words arrive bit by bit and never go back', s.lens.length);
  ok(await page.evaluate(() => { const a = document.querySelector('.rzc-a'); return a.__same === 1 && a.querySelector('.rzc-p').__same === 1; }), 'the finished answer is the one that was being written: not drawn again');
  ok(s.shifts < 0.05, 'nothing on the page jumps while it is written', s.shifts);
  const parts = await c.text('.rzc-a > .rzc-p'); ok(parts.length === 3 && /^The two stages/.test(parts[2]), 'it is in short parts, a heading starts its own', parts);
  const st = await page.evaluate(() => { const p = getComputedStyle(document.querySelector('.rzc-a .rzc-bl p')); return [p.fontFamily, p.color, p.fontSize]; }); // (11.6.3: the app's own letters, as on its buttons; black Times New Roman stays on what is handed in, see look.js)
  ok(/^Manrope/.test(st[0]) && st[2] === '16.5px', 'Ramz answers in the app\'s own letters', st);
  ok((await c.text('.rzc-next button')).join('|') === 'What happens at night?|Show me the equation|Quiz me on the stages|More', 'the next steps that came with the answer are under it', await c.text('.rzc-next button'));
  const sage = await c.sent('/api/sage'); ok(sage.length === 1 && sage[0].body.live === 1 && (await c.sent('.')).length === 1, 'one request to Ramz, and none for the next steps', (await c.sent('.')).map((x) => x.url));
  await page.click('.rzc-next [data-rz="steps"]'); ok((await c.text('.rzc-next button')).length === 12, 'More brings every next step the app had', await c.text('.rzc-next button'));
  await page.click('.rzc-next [data-rz="next:1"]'); await page.waitForTimeout(100); await c.idle(); const l = await c.list();
  ok(l.length === 4 && l[2].text === 'Show me the equation', 'a tap on a next step sends it', l.map((e) => e.text.slice(0, 30)));
  ok((await page.$$('.rzc-next')).length === 1 && (await page.$$('.rzc-foot:not(.rzc-old)')).length === 1, 'only the newest answer has next steps and its row of buttons');
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};

// what can be acted on in an answer
G.quiz = async (ok) => {
  const c = await open(), { page } = c;
  await c.send('check me on the stages'); await page.waitForSelector('.rzc-k-quiz .rzc-opt', { timeout: 15000 });
  const early = await page.evaluate(() => { const e = document.querySelector('#remyChatMessages'); return [remyChatHistory.some((x) => x.pending), /Answer:|Why:|splitting water|thylakoids\./i.test(e.innerText)]; });
  ok(early[0] && !early[1], 'the first question can be answered while the rest is written, and its answer is not given away', early);
  await page.click('[data-rz="pick:A"]'); await c.idle();
  ok(await page.evaluate(() => document.querySelector('.rzc-opt.no').innerText.startsWith('A') && document.querySelector('.rzc-opt.ok').innerText.startsWith('B') && /Not quite\. The green pigment/.test(document.querySelector('.rzc-fb').innerText)), 'a wrong tap shows the right answer and why, and stays when the answer is finished');
  ok(!(await page.$('.rzc-next')), 'while a quiz is open the next question is the next step');
  await page.click('[data-rz="quiz-next"]'); await page.click('[data-rz="pick:A"]'); await page.waitForTimeout(60); ok(await page.evaluate(() => /Right\./.test(document.querySelector('.rzc-fb').innerText)), 'a right tap says so');
  await page.click('[data-rz="pick:B"]').catch(() => {}); await page.click('[data-rz="quiz-next"]');
  await c.load(); ok(/Question 3 of 3/.test((await c.text('.rzc-k-quiz')).join()), 'after a refresh the quiz is where it was', await c.text('.rzc-k-quiz'));
  await page.click('[data-rz="pick:C"]'); await page.click('[data-rz="quiz-next"]'); await page.waitForTimeout(100);
  ok(/Your score 2 \/ 3/.test((await c.text('.rzc-k-quiz'))[0]), 'the score is counted', await c.text('.rzc-k-quiz'));
  await page.click('[data-rz="quiz-over"]'); await c.idle(); const b = (await c.sent('/api/sage')).pop().body;
  ok(b.message === 'Go over what I missed' && /Quiz so far: 1 A wrong, the answer is B; 2 A right; 3 C right\./.test(b.history[1].content), 'Ramz is told how it went with the next message', b.history[1].content.slice(-140));
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};
G.cards = async (ok) => {
  const c = await open(), { page } = c;
  await c.ask('how do I ask my lecturer for more time by email'); ok(/Extension for my biology report Dear Dr Mensah/.test((await c.text('.rzc-k-draft'))[0]), 'a draft is a card of its own', await c.text('.rzc-k-draft'));
  await page.click('[data-rz="draft-edit"]'); await page.waitForTimeout(80); ok(await page.evaluate(() => document.activeElement.classList.contains('rzc-ta')), 'Edit opens it in place, ready to type');
  await page.evaluate(() => { const t = document.querySelector('.rzc-ta'); t.value = t.value.replace('two more days', 'three more days'); t.dispatchEvent(new Event('input', { bubbles: true })); }); await page.click('[data-rz="draft-done"]'); await page.waitForTimeout(500);
  await c.load(); ok(/three more days/.test((await c.text('.rzc-k-draft'))[0]), 'a change is kept after a refresh');
  await page.click('[data-rz="draft-copy"]'); await page.waitForTimeout(150); const clip = await page.evaluate(() => navigator.clipboard.readText()); ok(/^Dear Dr Mensah,/.test(clip) && /three more days/.test(clip) && !/```/.test(clip), 'Copy takes the changed words', clip.slice(0, 60));
  await c.ask('plan my week for the exam'); ok(JSON.stringify((await c.sent('/api/sage')).pop().body.history).includes('three more days'), 'Ramz reads the draft as it is now');
  await page.click('[data-rz="tick:0"]'); await page.click('[data-rz="tick:2"]'); await page.waitForTimeout(100); ok(/^2 of 5 done/.test((await c.text('.rzc-k-todo'))[0]), 'steps are ticked with a tap', await c.text('.rzc-k-todo'));
  await page.click('[data-rz="todo-keep"]'); await page.waitForSelector('#rzcNewP'); await page.fill('#rzcNewP', 'Exam week'); await page.click('.rzc-pick form button'); await page.waitForTimeout(700);
  const kept = await page.evaluate(() => new Promise((r) => { const q = indexedDB.open('academic-home-projects', 1); q.onsuccess = () => { const g = q.result.transaction('projects').objectStore('projects').getAll(); g.onsuccess = () => { r(g.result.map((p) => [p.name, p.todos.length, p.todos.filter((t) => t.done).length])); q.result.close(); }; }; }));
  ok(kept.length === 1 && kept[0].join() === 'Exam week,5,2' && /Kept in Exam week/.test((await c.text('.rzc-k-todo'))[0]), 'the steps go into a project, ticks and all', kept);
  await c.load(); ok(/^2 of 5 done/.test((await c.text('.rzc-k-todo'))[0]), 'ticks are kept after a refresh');
  await c.ask('what is the difference between mitosis and meiosis'); const [dl] = await Promise.all([page.waitForEvent('download'), page.click('[data-rz="table-save"]')]); const csv = fs.readFileSync(await dl.path(), 'utf8');
  ok(/\.csv$/.test(dl.suggestedFilename()) && csv.charCodeAt(0) === 0xfeff && /Divisions,One,Two/.test(csv) && /New cells,"2, the same"/.test(csv), 'a table saves for Excel', csv.slice(0, 120));
  await page.click('[data-rz="table-full"]'); await page.waitForTimeout(500); ok(await page.evaluate(() => { const r = document.querySelector('#x93Full').getBoundingClientRect(); return r.width === innerWidth && r.height === innerHeight && !!document.querySelector('#x93FullBody table'); }), 'a table opens as a full page'); await page.click('#x93Shrink'); await page.waitForTimeout(500);
  await c.ask('teach me about osmosis'); const ch = await c.text('.rzc-choose button'); ok(ch.join('|') === 'It is new to me|I know the basics|Exam is this week|Something else', 'a question from Ramz is answered with a tap', ch);
  await page.click('[data-rz="choice:1"]'); await page.waitForTimeout(100); await c.idle(); const l = await c.list(); ok(l[l.length - 2].text === 'I know the basics' && !(await page.$('.rzc-choose')), 'the tapped answer is sent as the person’s own words', l[l.length - 2]);
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};
G.sources = async (ok) => {
  const c = await open(), { page } = c; await page.evaluate(() => { window.__flash = 0; window.__iv = setInterval(() => { if (/^References$/m.test((document.querySelector('#remyChatMessages') || {}).innerText || '')) __flash++; }, 15); });
  await c.ask('Does spaced practice help?'); ok(!(await page.evaluate(() => __flash)), 'the reference list never shows and then goes');
  const s = await c.text('.rzc-s'); ok(s.length === 2 && /Distributed practice in verbal recall tasks Cepeda et al\. · 2006/.test(s[0]), 'the papers behind it are cards under the answer', s);
  await page.click('.rzc-s'); await page.waitForTimeout(500); ok(await page.evaluate(() => /doi\.org\/10\.1037/.test(document.querySelector('#x92Src1 a').href) && /Distributed practice/.test(document.querySelector('#x92Src1 .x92-src-title').textContent)), 'a card opens the paper’s page, with Open the paper, Keep and Copy');
  await page.evaluate(() => { const d = document.querySelector('#x92Src1'); if (d.close) d.close(); }); await page.click('.x92-cite'); await page.waitForTimeout(400); ok(await page.evaluate(() => { const d = document.querySelector('#x92Src1'); return d.open && /Distributed/.test(d.innerText); }), 'so does a citation in the words'); await page.evaluate(() => document.querySelector('#x92Src1').close());
  await page.click('[data-rz="copy"]'); await page.waitForTimeout(150); const t = await page.evaluate(() => navigator.clipboard.readText()); ok(/^Spaced practice/.test(t) && /References\s+Cepeda, N\. J\./.test(t), 'Copy keeps the references', t.slice(-80));
  await page.click('.x93-amore'); await page.waitForTimeout(200); const items = await c.text('.x93-menu .x93-mi'); ok(['Reply', 'Copy', 'Select text', 'Listen', 'Full screen', 'Answer again', 'Humanizer', 'AI detector', 'Helpful', 'Not helpful'].every((x) => items.includes(x)), 'More has everything an answer could do', items);
  await page.click('.x93-menu [data-rx="aha"]'); await page.waitForTimeout(150); ok((await c.list())[1].rx.p0 === 'aha' && !!(await page.$('.rzc-rxc')) && !(await page.$('.x93-menu')), 'a reaction is one tap in the same menu');
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};

// talking back to an answer
G.talk = async (ok) => {
  const c = await open({ size: 'laptop' }), { page } = c; await c.ask('how does photosynthesis work');
  await page.hover('.rzc-a [data-p="p1"]'); await page.waitForTimeout(150); ok((await page.$$('.rzc-hov:not([hidden]) > button')).length === 3, 'with a mouse, React, Reply and More show beside the part');
  await page.click('.rzc-hov [data-h="react"]'); await page.waitForTimeout(100); await page.click('.rzc-hov [data-rx="huh"]'); await page.waitForTimeout(200); ok((await c.list())[1].rx.p1 === 'huh' && /Explain this part more simply/.test((await c.text('.rzc-huh'))[0] || ''), '“Not clear” marks the part and offers to explain it', await c.text('.rzc-huh'));
  await page.hover('.rzc-a [data-p="p2"]'); await page.waitForTimeout(150); await page.click('.rzc-hov [data-h="reply"]'); await page.waitForTimeout(100); ok(/^The two stages/.test((await c.text('#rzcBar .rzc-bar-t'))[0]), 'Reply shows which part above the box', await c.text('#rzcBar'));
  await page.keyboard.type('Which comes first?'); await page.keyboard.press('Enter'); await page.waitForTimeout(100); ok(!(await page.$('#rzcBar')) && /^The two stages/.test((await c.text('.rzc-q span'))[0]), 'the sent message carries the part it answers'); await c.idle();
  const b = (await c.sent('/api/sage')).pop().body; ok(/^About this part of your answer: “The two stages/.test(b.message) && /Which comes first\?$/.test(b.message) && /They marked “Think of a leaf[^”]*” as: not clear\./.test(b.history[1].content), 'Ramz is told the part, and what was not clear', [b.message.slice(0, 80), b.history[1].content.slice(-120)]);
  await page.click('.rzc-q'); await page.waitForTimeout(700); ok(await page.evaluate(() => { const p = document.querySelector('.rzc-a [data-p="p2"]'), r = p.getBoundingClientRect(); return p.classList.contains('rzc-lit') && r.top > 60 && r.bottom < innerHeight; }), 'a tap on it goes back to that part');
  // editing and versions
  await page.click('#remyInput'); await page.keyboard.press('ArrowUp'); await page.waitForTimeout(100); ok(await page.evaluate(() => document.querySelector('#remyInput').value === 'Which comes first?' && /Changing your message/.test(document.querySelector('#rzcBar').innerText)), 'the up arrow in an empty box changes the last message'); await page.keyboard.press('Escape'); await page.waitForTimeout(80); ok(await page.evaluate(() => document.querySelector('#remyInput').value === '' && !document.querySelector('#rzcBar')), 'Esc leaves it as it was');
  await page.hover('.rzc-me .rzc-u'); await page.waitForTimeout(150); await page.click('.rzc-hov [data-h="edit"]'); await page.fill('#remyInput', 'how does photosynthesis work at night'); await page.keyboard.press('Enter'); await page.waitForTimeout(100); await c.idle(); let l = await c.list();
  ok(l.length === 2 && l[0].text === 'how does photosynthesis work at night' && l[0].br.join() === '1,2' && /2 of 2/.test((await c.text('.rzc-ver'))[0]), 'an edited message is asked again and the first one is kept', l.map((e) => e.text.slice(0, 40)));
  await page.click('[data-rz="ver:-1"]'); await page.waitForTimeout(200); l = await c.list(); ok(l.length === 4 && l[0].text === 'how does photosynthesis work' && l[1].rx.p1 === 'huh' && l[3].role === 'assistant', 'the earlier version comes back with all that followed it', l.map((e) => e.text.slice(0, 30)));
  await c.load(); await page.click('[data-rz="ver:1"]'); await page.waitForTimeout(200); ok((await c.list())[0].text === 'how does photosynthesis work at night', 'both versions are there after a refresh');
  await page.click('.x93-amore'); await page.waitForTimeout(150); await page.evaluate(() => [...document.querySelectorAll('.x93-mi')].find((b) => /Answer again/.test(b.textContent)).click()); await page.waitForTimeout(100); await c.idle(); ok((await c.list())[0].br.join() === '2,3', 'Answer again keeps the answers before it', (await c.list())[0].br);
  // chosen words
  await page.evaluate(() => { const p = document.querySelector('.rzc-a [data-p="p0"] p').firstChild, r = document.createRange(); r.setStart(p, 0); r.setEnd(p, 14); const s = getSelection(); s.removeAllRanges(); s.addRange(r); document.activeElement.blur(); }); await page.waitForTimeout(400); await page.click('.rzc-ask'); ok((await c.text('#rzcBar .rzc-bar-t'))[0] === 'Photosynthesis', 'chosen words can be asked about on their own', await c.text('#rzcBar .rzc-bar-t'));
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};

// stop, wait, and what a bad connection does
G.stop = async (ok) => {
  const c = await open(), { page } = c; await c.send('long answer please'); await page.waitForFunction(() => (document.querySelector('.rzc-on') || {}).innerText && document.querySelector('.rzc-on').innerText.length > 260);
  ok(await page.evaluate(() => { const b = document.querySelector('#remyChatSendBtn'); return b.getAttribute('aria-label') === 'Stop' && !b.disabled && b.getClientRects().length > 0; }), 'Send is Stop while Ramz answers');
  await page.click('#remyChatSendBtn'); await page.waitForTimeout(200); let l = await c.list(); const had = l[1].text; ok(l[1].stopped && had.length > 200 && !l[1].pending && /Stopped/.test((await c.text('.rzc-stopped'))[0]), 'a stopped answer keeps what was written', had.length);
  await page.waitForTimeout(400); ok((await c.list())[1].text === had, 'and nothing more is added to it');
  await c.send('how does photosynthesis work'); await page.waitForTimeout(100); await c.idle(); ok((await c.list()).length === 4, 'the next question can be asked straight away');
  await page.waitForTimeout(5200); const n0 = (await c.sent('/api/sage')).length; await page.click('[data-rz="carry"]'); await page.waitForTimeout(1500); await page.waitForFunction(() => !Object.keys(rzc.state.A).length); l = await c.list();
  ok(l[1].text.length > had.length * 2 && l[1].text.startsWith(had.slice(0, 180)) && (await c.sent('/api/sage')).length === n0, 'Carry on brings the rest without asking again', [had.length, l[1].text.length]);
  // stopped before the first word: no error, and it can still be had, also after a refresh
  await c.send('how does photosynthesis work'); await page.click('#remyChatSendBtn'); await page.waitForTimeout(500); l = await c.list(); ok(l[5].stopped && !l[5].error && /^Stopped\s+Carry on$/.test((await c.text('.rzc-a')).pop().trim()), 'stopped before the first word, it says so and shows no error', l[5]);
  await page.evaluate(() => { const b = [...document.querySelectorAll('[data-rz="carry"]')].pop(); b.click(); }); await c.idle(); l = await c.list(); ok(!l[5].stopped && /^Photosynthesis is/.test(l[5].text), 'and Carry on brings it', l[5].text.slice(0, 40)); await page.evaluate(() => { remyChatHistory.length = 4; renderRemyChatMessages(); });
  // stopped, page closed, carried on from the server's copy
  await c.send('long answer please, again'); await page.waitForFunction(() => (document.querySelector('.rzc-on') || {}).innerText && document.querySelector('.rzc-on').innerText.length > 200); await page.click('#remyChatSendBtn'); await page.waitForTimeout(6000); await c.load(); await page.evaluate(() => { const b = [...document.querySelectorAll('[data-rz="carry"]')].pop(); b.click(); }); await c.idle(); l = await c.list();
  ok(!l[5].stopped && l[5].text.length > 2000 && (await c.sent('/api/sage')).length === 0 && (await c.sent('/api/once')).length >= 1, 'even after the page was closed', [l[5].text.length, l[5].stopped]);
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};
G.wait = async (ok) => {
  const c = await open(), { page } = c; await c.send('long answer please'); await page.waitForSelector('.rzc-on'); await c.send('how does photosynthesis work'); await page.waitForTimeout(100); await c.send('check me on the stages'); await page.waitForTimeout(100);
  let l = await c.list(); ok(l.length === 4 && l[2].wait && l[3].wait && (await c.text('.rzc-w')).length === 2 && (await page.evaluate(() => document.querySelector('#remyInput').value)) === '', 'messages sent while Ramz answers wait in the chat', l.map((e) => [e.text.slice(0, 20), e.wait]));
  await page.evaluate(() => { const b = [...document.querySelectorAll('[data-rz="back"]')].pop(); b.click(); }); await page.waitForTimeout(100); ok((await page.evaluate(() => document.querySelector('#remyInput').value)) === 'check me on the stages' && (await c.list()).length === 3, 'one that waits can be taken back into the box'); await page.fill('#remyInput', '');
  await c.idle(); l = await c.list(); ok(l.length === 4 && l.map((e) => e.role[0]).join('') === 'uaua' && l[2].text === 'how does photosynthesis work' && /Photosynthesis is/.test(l[3].text), 'the other goes by itself when he has finished', l.map((e) => e.text.slice(0, 25)));
  await c.ctx.setOffline(true); await page.waitForTimeout(150); await c.send('what is the difference between mitosis and meiosis'); await page.waitForTimeout(200); ok((await c.list())[4].wait && /back online/.test((await c.text('.rzc-w'))[0]), 'with no connection a message waits and says so', await c.text('.rzc-w'));
  const saved = await page.evaluate(() => { const k = Object.keys(localStorage).find((x) => /^mc_chats_/.test(x)); return JSON.parse(localStorage.getItem(k)).remy.pop(); }); ok(saved.wait && /mitosis/.test(saved.content), 'it is saved, so closing the app loses nothing');
  await c.ctx.setOffline(false); await page.waitForTimeout(900); await c.idle(); l = await c.list(); ok(l.length === 6 && !l[4].wait && /main difference/.test(l[5].text), 'back online, it goes', l.length);
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};
G.lost = async (ok) => {
  const c = await open(), { page } = c;
  await page.evaluate(() => { __net.error = 'Ramz could not respond just now. Please try again.'; }); await c.send('how does photosynthesis work'); await page.waitForSelector('.rzc-err'); ok(/could not respond/.test((await c.text('.rzc-err p'))[0]) && (await c.text('.rzc-err button')).join() === 'Retry,Edit,Copy', 'a failed answer says why, with Retry, Edit and Copy', await c.text('.rzc-err'));
  await c.send('check me on the stages'); await page.waitForTimeout(100); await c.idle(); ok((await c.list()).length === 4, 'the next question can still be asked'); await page.click('.rzc-err [data-rz="retry"]'); await page.waitForTimeout(100); await c.idle(); ok((await c.list()).filter((e) => e.error).length === 0 && (await c.list()).some((e) => /Photosynthesis is/.test(e.text)), 'Retry asks it again', (await c.list()).map((e) => e.text.slice(0, 20)));
  await page.evaluate(() => { __net.cut = 900; }); await c.send('long answer please'); await page.waitForTimeout(300); await c.idle(); let l = await c.list(); ok(l[l.length - 1].text.length > 2000 && (await c.sent('/api/once')).length > 0, 'a connection lost half way: the rest is collected, not asked again', [l[l.length - 1].text.length, l[l.length - 1].error]);
  // a refresh in the middle
  const n = (await c.sent('/api/sage')).length; await c.send('long answer please, once more'); await page.waitForFunction(() => { const a = [...document.querySelectorAll('.rzc-on')].pop(); return a && a.innerText.length > 200; }); await c.load(); const mid = await page.evaluate(() => { const a = document.querySelector('.rzc-on'); return [document.querySelector('.rzc-now-w') && document.querySelector('.rzc-now-w').textContent, a ? a.innerText.length : 0]; });
  ok(mid[0] === 'Getting your answer back' && mid[1] > 100, 'after a refresh in the middle, what was written is there and the rest is on its way', mid); await c.idle(); l = await c.list(); ok(l[l.length - 1].text.length > 2000 && !l[l.length - 1].error && (await c.sent('/api/sage')).length === 0, 'and it arrives without asking again', l[l.length - 1].text.length);
  // the draft of a message
  await c.type('half a thought'); await page.waitForTimeout(700); await c.load(); await page.waitForTimeout(600); ok((await page.evaluate(() => document.querySelector('#remyInput').value)) === 'half a thought', 'words not sent yet are back in the box after a refresh');
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};

// an old chat, opened again; a long one; another chat while Ramz answers
G.old = async (ok) => {
  const c = await open(), { page } = c;
  const OLD = [{ role: 'user', content: 'What is osmosis?' }, { role: 'assistant', content: 'Osmosis is water moving through a membrane.\n\n• It goes from weak to strong solutions\n• It needs no energy', thinking: null, sources: [{ n: 1, title: 'Osmosis explained', url: 'https://example.org/osmosis' }], searched: ['osmosis'], papers: [], title: null }, { role: 'user', content: 'Thanks' }, { role: 'assistant', error: true, content: 'This reply was interrupted. Tap Retry to ask again.' }];
  await page.evaluate((o) => { const k = 'mc_chats_' + currentUser.id; localStorage.setItem(k, JSON.stringify({ remy: o, cite: [], remyChat: { id: 'cold1', title: 'Osmosis', created: Date.now() - 9e8 }, citeChat: null })); _pageIsUnloading = true; saveChats = function () {}; }, OLD); await c.load();
  ok((await c.text('.rzc-a > .rzc-p')).length === 1 && (await c.text('.rzc-a li')).length === 2 && (await c.text('.rzc-s')).length === 1 && (await c.text('.rzc-err button')).length === 3, 'a chat from before opens in the new look, with its sources and its failed answer', await c.text('#remyChatMessages > *'));
  ok(/^\[?1/.test((await c.text('.rzc-s'))[0]) || /Osmosis explained/.test((await c.text('.rzc-s'))[0]), 'its source is a card', await c.text('.rzc-s'));
  await page.click('.rzc-did-b'); await page.waitForTimeout(80); ok(/Searched for “osmosis”/.test((await c.text('.rzc-did'))[0] || ''), 'what was searched for is one tap away', await c.text('.rzc-did'));
  await page.click('.rzc-err [data-rz="retry"]'); await page.waitForTimeout(100); await c.idle(); ok((await c.list()).length === 4 && !(await c.list())[3].error, 'its failed answer can be tried again');
  // more than forty messages stay after a refresh
  await page.evaluate(() => { for (let i = 0; i < 60; i++) { remyChatHistory.push({ role: 'user', content: 'Question ' + i }, { role: 'assistant', content: 'Answer ' + i + ' in a few words.' }); } renderRemyChatMessages(); }); await page.waitForTimeout(900); await c.load(); ok((await c.list()).length === 124, 'a long chat is kept whole', (await c.list()).length);
  const near = await page.evaluate(() => { const p = document.querySelector('#aiRemyPanel'); return p.scrollHeight - p.clientHeight - p.scrollTop; }); ok(near < 40, 'it opens at the newest message', near);
  // reading back while an answer arrives: the page does not move
  await c.send('long answer please'); await page.waitForSelector('.rzc-on'); await page.waitForTimeout(500); await page.mouse.move(200, 400); await page.mouse.wheel(0, -1500); await page.waitForTimeout(250); const y0 = await page.evaluate(() => { const r = [...document.querySelectorAll('#remyChatMessages > [data-rk]')].find((x) => x.getBoundingClientRect().top > 300); window.__r = r; return r.getBoundingClientRect().top; }); await page.waitForTimeout(1500); const y1 = await page.evaluate(() => __r.getBoundingClientRect().top); ok(Math.abs(y0 - y1) < 2, 'reading further up is not disturbed', [y0, y1]);
  ok(await page.evaluate(() => { const b = document.querySelector('#rzcDown'); return !b.hidden && b.getAttribute('aria-label') === 'Go to the newest'; }), 'a button leads back to the newest'); ok(await page.evaluate(() => [...document.querySelectorAll('#rzcDown, #rz76Down')].filter((b) => b.getClientRects().length).length === 1), 'one button goes to the newest, not two'); await page.click('#rzcDown'); await page.waitForTimeout(900); ok((await page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY)) < 60, 'and does');
  await page.evaluate(() => aiNew()); await page.waitForTimeout(200); ok((await c.list()).length === 0 && !!(await page.$('#aiHello')), 'a new chat can be started while Ramz answers'); await c.ask('check me on the stages'); await page.waitForTimeout(5200); await page.evaluate(() => chatOpen('remy', 'cold1')); await page.waitForTimeout(700); const l = await c.list(); ok(l.length === 126 && l[125].text.length > 2000 && !l[125].pending, 'and the answer is in the other chat when it is opened', [l.length, (l[125] || {}).text && l[125].text.length]);
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};

// a quiz, slides or a sheet that Ramz makes is one card in the chat: being made, then the finished thing, or what went wrong
G.made = async (ok) => {
  const c = await open(), { page } = c, card = async () => (await c.text('.rzc-job')).pop() || '', words = () => page.evaluate(() => document.querySelector('#remyChatView').innerText);
  await c.send('make a quiz on photosynthesis'); await page.waitForSelector('.rp-go'); ok(/Make it/.test(await words()) && !(await page.$('.rzc-job')), 'Ramz first shows what it would make, and its points');
  await page.click('.rp-go'); await page.waitForTimeout(350); ok(await card() === 'Practice quiz A practice quiz on photosynthesis Making it' && await page.evaluate(() => !!document.querySelector('#remyChatView').getClientRects().length), 'the card says Making it, and the chat stays on the screen', await card());
  await page.waitForSelector('.rzc-j-ready'); ok(await card() === 'Practice quiz Photosynthesis Open 3 questions', 'the same card is now the finished quiz', await card()); ok(!/is making|Making it/.test(await words()), 'no line about making it stays behind', await words());
  await page.waitForFunction(() => remyChatHistory[1].job.kept); await c.ask('how does photosynthesis work'); ok(await page.evaluate(() => rzc.tell(remyChatHistory[1]).content === '(Practice quiz: Photosynthesis (3 questions))'), 'Ramz knows it was made');
  await c.load(); await page.waitForSelector('.rzc-job'); ok(/Photosynthesis Open 3 questions/.test((await c.text('.rzc-job'))[0]), 'after a refresh it is still there'); await page.waitForTimeout(900);
  await page.click('.rzc-job [data-rz="open"]'); await page.waitForFunction(() => { const q = document.querySelector('#quizPractice'); return q && q.getClientRects().length && /light reactions happen/.test(q.innerText); }); ok(true, 'Open brings that very quiz');
  await page.evaluate(() => openAITool('chat')); await page.waitForTimeout(300); ok((await page.$$('.rzc-job')).length === 1, 'and the chat is as it was');
  // it could not be made: said on the card, and made from there
  await page.evaluate(() => { __net.madeFail = 1; }); await c.send('make a quiz on cells'); await page.waitForSelector('.rp-go'); await page.click('.rp-go'); await page.waitForSelector('.rzc-j-no'); ok(/couldn't be made this time\. Try again\. Try again Open$/.test(await card()), 'a failure is said on the card, with Try again', await card());
  await page.click('.rzc-j-no [data-rz="job-again"]'); await page.waitForTimeout(200); ok(/Making it$/.test(await card()), 'Try again makes it from there'); await page.waitForFunction(() => document.querySelectorAll('.rzc-j-ready').length === 2); await page.click('.rzc-job:last-of-type [data-rz="open"], .rzc-j-ready:nth-last-child(1 of .rzc-j-ready) [data-rz="open"]'); await page.waitForFunction(() => { const q = document.querySelector('#quizPractice'); return q && q.getClientRects().length; }); ok(true, 'and it opens'); await page.evaluate(() => openAITool('chat'));
  // a refresh while it is being made: collected, not made twice
  await c.send('make slides on photosynthesis slowly'); await page.waitForSelector('.rp-go'); await page.click('.rp-go'); await page.waitForTimeout(500); await c.load(); await page.waitForFunction(() => document.querySelectorAll('.rzc-job').length === 3);
  ok(/Making it$/.test(await card()), 'after a refresh it still says it is being made'); await page.waitForFunction(() => document.querySelectorAll('.rzc-j-ready').length === 3, null, { timeout: 15000 }); ok(/^Slides Photosynthesis Open 5 slides$/.test(await card()) && !(await c.sent('slides/draft')).length, 'and is brought in when it is finished, not made again', await card());
  await page.evaluate(() => [...document.querySelectorAll('.rzc-job [data-rz="open"]')].pop().click()); await page.waitForFunction(() => { const s = document.querySelector('#slideStudio'); return s && s.getClientRects().length && /The two stages/.test(s.innerText); }, null, { timeout: 15000 }); ok(await page.evaluate(() => !!remyChatHistory.filter((e) => e.job && e.job.tool === 'deck')[0].job.key), 'Open brings the slides into Slide Studio'); await page.evaluate(() => studioClose()); await page.waitForTimeout(400);
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
  // notes handed over, and an older chat that holds only the line
  const d = await open(); await d.ask('how does photosynthesis work'); await d.page.evaluate(() => aiHandOver('chat', { to: 'summarize', kind: 'sheet' }, 'Plants use light to make sugar. '.repeat(20))); await d.page.waitForSelector('.rzc-j-ready'); await d.page.waitForFunction(() => remyChatHistory[3].job.kept); ok(/^Revision sheet Photosynthesis Open Ready$/.test((await d.text('.rzc-job'))[0]), 'a revision sheet has its card too', await d.text('.rzc-job'));
  await d.page.click('.rzc-job [data-rz="open"]'); await d.page.waitForFunction(() => { const n = document.querySelector('#notesOutput'); return n && n.getClientRects().length && /Calvin cycle/.test(n.innerText); }); ok(true, 'and opens from it'); await d.page.evaluate(() => { openAITool('chat'); remyChatHistory.push({ role: 'user', content: 'What is engineering' }, { role: 'assistant', content: 'Ramz is making a practice quiz.', routed: true }); renderRemyChatMessages(); }); await d.page.waitForTimeout(200);
  ok((await d.text('.rzc-job')).pop() === 'Practice quiz Open' && !/is making/.test(await d.page.evaluate(() => document.querySelector('#remyChatView').innerText)), 'an older chat’s “Ramz is making a practice quiz.” is the quiz and its Open, not a line that never ends', await d.text('.rzc-job'));
  // its Open finds the quiz that was kept for those words (24 December: it opened an empty page)
  await d.page.evaluate(() => _part('study').then(() => { const q = [{ question: 'What do engineers do?', options: ['Design', 'Sleep'], correct_answer: 'Design', type: 'multiple_choice' }]; _quizPut({ id: 'q-eng', title: 'What Engineering Is', questions: q, audience: 'student', style: 'mixed', created: Date.now() - 5000, used: Date.now(), attempts: [], lastMissed: [], cards: [] }, true); _quizPut({ id: 'q-cell', title: 'Cells', questions: q, audience: 'student', style: 'mixed', created: Date.now(), used: Date.now(), attempts: [], lastMissed: [], cards: [] }, true); })); await d.page.waitForTimeout(500);
  await d.page.evaluate(() => [...document.querySelectorAll('.rzc-job [data-rz="open"]')].pop().click()); await d.page.waitForFunction(() => { const q = document.querySelector('#quizPractice'); return q && q.getClientRects().length && /What do engineers do/.test(q.innerText); }).then(() => ok(true, 'and its Open brings that quiz'), () => ok(false, 'and its Open brings that quiz'));
  ok(!d.errors.length, 'no errors', d.errors); await d.browser.close();
};

// the owner's iPhone, 24 December: a long press opened two of the app's menus and the phone's own selection at once
G.press = async (ok) => {
  const c = await open(), { page } = c; await c.ask('write an email to my lecturer'); await c.ask('how does photosynthesis work');
  await page.evaluate(() => { remyChatHistory.push({ role: 'user', content: 'What is engineering' }, { role: 'assistant', content: 'Ramz is making a practice quiz.', routed: true }, { role: 'user', content: 'quiz please' }, { role: 'assistant', content: 'A quiz', plan: { title: 'A quiz on cells', tool: 'quiz', state: 'open', points: 3, params: {} } }, { role: 'user', content: 'and this' }, { role: 'assistant', error: true, content: 'Ramz could not respond' }); renderRemyChatMessages(); }); await page.waitForTimeout(300);
  const menus = () => page.evaluate(() => ({ menus: [...document.querySelectorAll('.x99-menu, .x93-menu, .x88-menu, [role=menu]')].filter((m) => m.getClientRects().length).length, dim: document.querySelectorAll('.x99-dim').length, chosen: String(getSelection()).length, panel: RZ52.open }));
  for (const [sel, name, n] of [['.rzc-a .rzc-p[data-p="p1"]', 'part of an answer', 1], ['.rzc-k-draft', 'draft', 1], ['.rzc-u', 'message of your own', 1], ['.rzc-foot .rzc-i:last-child', 'More button', 1], ['.rzc-job', 'card of something made', 0], ['.rzc-old1 .rp-card, .rzc-old1 .rzc-pl', 'plan', 0], ['.rzc-err', 'failed answer', 0]]) {
    if (!(await c.hold(sel))) { ok(false, 'there is a ' + name + ' to press'); continue; }
    const m = await menus(); ok(m.menus === n && !m.chosen && !m.panel, 'a long press on a ' + name + (n ? ' opens one menu, and only one' : ' opens no menu on top of it') + ', with no text chosen by the phone', m);
    await page.evaluate(() => { x99.closeMenu(false); document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); }); let left; for (let n = 0; n < 30; n++) { await page.waitForTimeout(50); left = await menus(); if (n > 3 && !left.menus && !left.dim) break; } ok(!left.menus && !left.dim, 'and nothing stays when it closes (' + name + ')', left);
  }
  const sel = await page.evaluate(() => [...document.querySelectorAll('#remyChatView, #remyChatMessages, #remyChatMessages *')].filter((n) => !n.closest('textarea, input, svg') && getComputedStyle(n).userSelect !== 'none').map((n) => n.className || n.tagName).slice(0, 5)); ok(!sel.length, 'nowhere in the chat can the phone start its own selection on a press', sel);
  await c.hold('.rzc-a .rzc-p[data-p="p1"]'); await page.evaluate(() => [...document.querySelectorAll('.x99-menu [role=menuitem]')].filter((b) => b.innerText.trim() === 'Select text')[0].click()); await page.waitForTimeout(250); ok(await page.evaluate(() => /leaf/.test(String(getSelection())) && getComputedStyle(document.querySelector('.rzc-sel')).userSelect === 'text'), 'Select text still lets words be chosen');
  ok(!c.errors.length, 'no errors', c.errors); await c.browser.close();
};

// reached by finger, by keyboard, by screen reader; calm; large text; seven languages
G.reach = async (ok) => {
  const c = await open(), { page } = c; await c.ask('how does photosynthesis work'); const cdp = await c.ctx.newCDPSession(page);
  ok(await page.evaluate(() => document.querySelector('#remyChatMessages').getAttribute('aria-live') === 'off' && /^Ramz answered: Photosynthesis is/.test(document.querySelector('#rzcSay').textContent)), 'a screen reader hears the answer once, when it is finished', await page.evaluate(() => document.querySelector('#rzcSay').textContent));
  const box = await page.evaluate(() => { const r = document.querySelector('.rzc-a [data-p="p1"]').getBoundingClientRect(); return [r.left + 60, r.top + 30]; }), touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  await touch('touchStart', box[0], box[1]); await page.waitForTimeout(600); await touch('touchEnd'); await page.waitForTimeout(250); ok((await c.text('.x99-menu [role=menuitem]')).slice(0, 3).join() === 'Reply,Copy,Select text' && (await page.$$('.x99-menu [data-rx]')).length === 5, 'a long press opens the menu with reactions, like the rest of the app', await c.text('.x99-menu'));
  await page.screenshot({ path: path.join(SHOTS, 'hold.png') }); await page.click('.x99-menu [data-rx="love"]'); await page.waitForTimeout(200); ok((await c.list())[1].rx.p1 === 'love' && !(await page.$('.x99-menu')), 'a reaction is chosen there');
  await touch('touchStart', box[0], box[1]); for (let i = 1; i <= 8; i++) { await touch('touchMove', box[0] + i * 11, box[1]); await page.waitForTimeout(16); } await touch('touchEnd'); await page.waitForTimeout(350); ok(/^Think of a leaf/.test((await c.text('#rzcBar .rzc-bar-t'))[0] || ''), 'a part drawn to the side is replied to', await c.text('#rzcBar')); await page.click('#rzcBar [data-bar]');
  await page.evaluate(() => document.querySelector('.rzc-a [data-p="p0"]').focus()); await page.keyboard.press('Shift+F10'); await page.waitForTimeout(250); ok(await page.evaluate(() => document.activeElement.getAttribute('role') === 'menuitem'), 'the keyboard opens the same menu'); await page.keyboard.press('ArrowRight'); ok(await page.evaluate(() => document.activeElement.dataset.rx === 'love'), 'and reaches the reactions'); await page.keyboard.press('Escape'); await page.waitForTimeout(200);
  const names = await page.evaluate(() => [...document.querySelectorAll('#remyChatMessages button, #aiComposer button')].filter((b) => b.getClientRects().length && !(b.getAttribute('aria-label') || b.innerText).trim()).length); ok(names === 0, 'every button has a name', names);
  const small = await page.evaluate(() => [...document.querySelectorAll('.rzc-next button, .rzc-foot button, .rzc-b1, .rzc-c')].filter((b) => { const r = b.getBoundingClientRect(); return r.width && (r.height < 40 || r.width < 40); }).map((b) => b.className)); ok(!small.length, 'buttons are big enough for a finger', small);
  await c.browser.close();
  const k = await open({ calm: true }); await k.ask('how does photosynthesis work'); ok(await k.page.evaluate(() => document.getAnimations().filter((a) => a.playState === 'running' && a.effect && a.effect.target && a.effect.target.closest && a.effect.target.closest('#remyChatView')).length === 0), 'with calm motion nothing moves'); await k.browser.close();
  const big = await open({ size: 'small', ls: { mc_text_size: 'xl' } }); await big.page.evaluate(() => { document.documentElement.style.fontSize = '24px'; document.documentElement.setAttribute('data-text', 'xl'); }); await big.ask('what is the difference between mitosis and meiosis'); await big.ask('check me on the stages'); await big.page.screenshot({ path: path.join(SHOTS, 'small.png') });
  ok(await big.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth && [...document.querySelectorAll('#remyChatMessages .rzc-p, .rzc-next button')].every((e) => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= -1 && r.right <= innerWidth + 1); })), 'on the smallest phone with the largest text nothing runs off the side'); await big.browser.close();
};
G.words = async (ok) => {
  const names = { es: 'es-ES', fr: 'fr-FR', pt: 'pt-BR', ar: 'ar-EG', zh: 'zh-CN', hi: 'hi-IN' };
  const left = Object.keys(names), one = async (L) => {
    const c = await open({ locale: names[L], ls: { ah95_lang: L } }), { page } = c; await page.waitForFunction((L) => window.x95 && x95.lang() === L, L);
    const miss = await page.evaluate(() => { const k = Object.keys(window.RZCW); return k.filter((x) => rzc.T(x) === x && !/^(Table|Photos|Sources|Question \{a\}|Stop|Wow|1 question|\{n\} questions|1 slide|\{n\} slides)$/.test(x)); }); ok(!miss.length, L + ': every word of the chat has its translation', miss.slice(0, 5));
    await c.send('how does photosynthesis work'); await page.waitForSelector('.rzc-now-w'); const now = (await c.text('.rzc-now-w'))[0]; ok(now && !/Reading|Thinking|Writing/.test(now), L + ': the live line is in the language', now); await c.idle(); await c.ask('how do I ask my lecturer for more time by email');
    const eng = await page.evaluate(() => { const own = ['.rzc-row', '.rzc-foot', '.rzc-w', '.rzc-ver', '.rzc-chip-m', '.rzc-huh']; const out = []; own.forEach((s) => document.querySelectorAll(s).forEach((n) => { [n].concat([...n.querySelectorAll('button')]).forEach((b) => { const t = (b.getAttribute && b.getAttribute('aria-label')) || (b.tagName === 'BUTTON' ? b.innerText : ''); if (/\b(Copy|Edit|Open|Reply|More|Helpful|Listen|Answer|This|the)\b/.test(t)) out.push(t); }); })); return out; }); ok(!eng.length, L + ': no English left on the buttons', eng);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), L + ': nothing runs off the side'); await page.evaluate(() => rzc.edit(remyChatHistory[2].id)); await page.waitForTimeout(150); await page.screenshot({ path: path.join(SHOTS, 'lang-' + L + '.png') });
    if (L === 'ar') { const r = await page.evaluate(() => { const u = document.querySelector('.rzc-u').getBoundingClientRect(), a = document.querySelector('.rzc-a .rzc-p').getBoundingClientRect(); return [document.dir || document.documentElement.dir, u.left < innerWidth - u.right, a.right > innerWidth - 40]; }); ok(r[0] === 'rtl' && r[1] && r[2], 'ar: your words are on the left, Ramz’s on the right', r); }
    ok(!c.errors.length, L + ': no errors', c.errors); await c.browser.close();
  }, lane = async () => { while (left.length) await one(left.shift()); };
  await Promise.all([lane(), lane()]);
};

Object.assign(G, require('./screen'), require('./pages'), require('./look'));

(async () => {
  const want = process.argv.slice(2), names = Object.keys(G).filter((g) => !want.length || want.includes(g)), t0 = Date.now(); let i = 0;
  const lane = async () => { while (i < names.length) { const g = names[i++]; try { await G[g](say(g)); } catch (e) { fails++; console.log('FAIL ' + g + ': stopped: ' + String(e.message).replace(/\u001b\[\d+m/g, "").replace(/\s+/g, " ").slice(0, 1200) + ' ' + ((e.stack || '').match(/run\.js:\d+/) || [''])[0]); } } };
  await Promise.all([lane(), lane(), lane()]);
  console.log((fails ? fails + ' FAILED' : 'ALL PASS') + ' (' + count + ' checks, ' + Math.round((Date.now() - t0) / 1000) + ' s)'); process.exit(fails ? 1 : 0);
})();
