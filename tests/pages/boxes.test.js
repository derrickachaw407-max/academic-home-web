// Check my citations and Proofread share one writing box: the same height, room inside and edge, the same bar (Paste, Copy,
// Clear, a count in words), Clear that can be undone, and on a laptop the box on the left of the page's own buttons.
// Run: node tests/pages/boxes.test.js   (needs jsdom, see tests/research11/boot.js)
const {boot}=require('../research11/boot'), fs=require('fs'), path=require('path'); const ROOT=path.resolve(__dirname,'../..');
let fails=0; const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(c?'':'   ['+String(x).slice(0,300)+']')); if(!c) fails++;};
const css=fs.readdirSync(ROOT).filter(f=>/^(app-8\.7|p-[\w-]+)\.[0-9a-f]{10}\.css$/.test(f)).map(f=>fs.readFileSync(path.join(ROOT,f),'utf8')).join('\n');
const both=prop=>{ const re=/:is\(#screen-cites #ccText, #screen-proof #pfText\)\s*\{([^}]*)\}/g; const out=[]; let m; while((m=re.exec(css))){ const p=m[1].match(new RegExp('(?:^|;)\\s*'+prop+'\\s*:\\s*([^;]+)')); if(p) out.push(p[1].trim()); } return out; };
(async()=>{
  // 1. one box for both pages, in the styles
  ok(both('height')[0]==='232px'&&both('padding')[0]==='12px 14px !important','both writing boxes are 232 high with 12 by 14 inside on phones and tablets',both('height')+' '+both('padding'));
  ok(both('height')[1]==='58vh','and the same height on a laptop',both('height'));
  ok(/#screen-cites #ccPage\.cc66-page\s*\{[^}]*display:\s*grid/.test(css)&&/#screen-cites #ccPage\.cc66-page > \.cc66-box\s*\{[^}]*grid-column:\s*1/.test(css),'on a laptop Check my citations puts the box on the left of its button, as Proofread does');

  ok(/#screen-cites \.cc66-box \.pf-row::before\s*\{[^}]*flex-basis:\s*100%/.test(css),'on a phone its bar breaks where Proofread\u2019s does');

  // 2. the bar of Check my citations
  const a=await boot({wait:500}); const {d,js,sleep,w}=a;
  let copied=null; w.copyToClipboard=(t)=>{copied=t;};
  js('ccOpen()'); await sleep(150);
  const t=d.getElementById('ccText'), cp=d.getElementById('ccCopy'), clr=d.getElementById('ccClear');
  ok(!!t&&!!cp&&!!clr,'Check my citations has Copy beside Clear',[!!t,!!cp,!!clr]);
  ok(cp&&cp.hidden&&clr&&clr.hidden,'with nothing written, Copy and Clear wait out of sight, as in Proofread',cp&&cp.hidden);
  const TXT='Sleep helps memory because the brain replays the day (Walker, 2017). Smith (2019) found the same in teenagers.';
  t.value=TXT; js('ccInput()'); await sleep(50);
  ok(!cp.hidden&&!clr.hidden,'once there is writing they show');
  ok(d.getElementById('ccCount').textContent==='18 words','the count is in words, as in Proofread',d.getElementById('ccCount').textContent);
  cp.click(); ok(copied===TXT,'Copy copies the writing',copied);
  t.value=TXT.repeat(230); js('ccInput()'); await sleep(50);
  ok(/ \/ 30,000$/.test(d.getElementById('ccCount').textContent),'near the limit, the characters against the limit show too',d.getElementById('ccCount').textContent);
  // 3. Clear can be undone, with the results
  t.value=TXT; js('ccInput()'); const out=d.getElementById('ccOut'); out.hidden=false; out.innerHTML='<p>result</p>';
  js('ccClear()'); await sleep(50);
  ok(t.value===''&&out.hidden,'Clear empties the box and puts the results away, as before');
  ok(d.getElementById('snackbar').classList.contains('show')&&d.getElementById('snackbarUndo').style.display!=='none','and offers Undo');
  js('_snackUndo&&_snackUndo()'); await sleep(50);
  ok(t.value===TXT&&!out.hidden&&out.innerHTML==='<p>result</p>','Undo brings back the writing and its results',t.value.length+' '+out.hidden);
  // 4. Cleared. in the person's language
  js('x95.set&&0'); w.x95.lang=()=>'fr'; js('showUndoSnackbar("Cleared.")');
  ok(d.getElementById('snackbarMsg').textContent==='Effacé.','"Cleared." is said in the person\u2019s language',d.getElementById('snackbarMsg').textContent);
  ok(!a.errs.length,'no error on the way',a.errs[0]);
  console.log(fails?fails+' FAILED':'ALL PASS'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL crash',e.stack);process.exit(1)});
