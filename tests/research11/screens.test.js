const {boot}=require('./boot'), fs=require('fs');
const F=JSON.parse(fs.readFileSync(process.env.FIX||require('path').join(__dirname,'answers.json'),'utf8'));
let fails=0; const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(c||x===undefined?'':'   ['+String(x).slice(0,300)+']')); if(!c) fails++;};
(async()=>{
 let next=null, calls=[];
 const a=await boot({answer:(p,o,w)=>{
  if(p.startsWith('/api/analysis/columns')){ const s=o.body&&o.body.get?JSON.parse(o.body.get('spec')):JSON.parse(o.body).spec; calls.push(['columns',s]); return next&&next.columns?next.columns:(s.as_is&&s.as_is.length?F.columns_asis:F.columns); }
  if(p.startsWith('/api/analysis/test')){ const s=JSON.parse(o.body.get('spec')); calls.push(['test',s]); return F[next&&next.test||s.aim]||F.compare; }
  if(p.startsWith('/api/analysis/read')){ calls.push(['read',o.body.get('as_is')]); return {name:'x.csv',n:64,vars:[{id:'v1',label:'Age',kind:'number',n:60,missing:4,cats:[['17-20',30],['21-31',30]]}],cross:{},sections:{},left:[],problems:[],look:o.body.get('as_is')&&o.body.get('as_is')!=='[]'?F.columns_asis.look:F.columns.look}; }
  if(p.startsWith('/api/surveys/advice')){ const b=JSON.parse(o.body); calls.push(['advice',b]); return b.guide?F.guide:F.advice; }
  if(p.includes('/auth/')||p.startsWith('/api/me')) return {user:{id:7,name:'Ama',email:'ama@example.com',plan:'year'}};
  if(p.startsWith('/api/research/sure')){ calls.push(['sure',JSON.parse(o.body)]); return {sure:F.research.sure,papers:F.research.papers.map(x=>({n:x.n,sure:x.sure}))}; }
  if(p.startsWith('/api/surveys')) return {surveys:[]};
  return {}; }});
 const {d,w,js,sleep}=a, $=s=>d.querySelector(s), $$=s=>[...d.querySelectorAll(s)];
 const click=async s=>{const e=typeof s==='string'?$(s):s; if(!e) throw new Error('nothing at '+s); e.dispatchEvent(new w.MouseEvent('click',{bubbles:true,cancelable:true})); await sleep(5);};
 const type=async(s,v)=>{const e=$(s); e.value=v; e.dispatchEvent(new w.Event('input',{bubbles:true})); await sleep(5);};
 const pick=async(s,v)=>{const e=$(s); e.value=v; e.dispatchEvent(new w.Event('change',{bubbles:true})); await sleep(5);};
 ok(a.errs.length===0,'the app starts with the new file and no error',a.errs[0]);
 // ---- analyse my data
 js('azOpen()'); await sleep(50);
 const load=async()=>{ js('AZ80.file=new File(["a"],"answers.csv");AZ80.survey=null;AZ80.name="answers.csv";AZ80.cols=[];AZ80.sel={};AZ80.aim=null;_az80Read()'); await sleep(60); };
 await load();
 const look=$('#analysePage .r11-look'); ok(look&&/4 things to look at before you go on/.test(look.textContent),'the file card says how many things to look at',look&&look.textContent);
 ok($$('.r11-n-look li').length===4&&/230/.test(look.textContent)&&/decimal comma/.test(look.textContent),'and names each: a slip, and what was put right');
 await click($$('.r11-look [data-r11="asis"]').find(b=>/Hours/.test(b.dataset.name))); await sleep(60);
 ok(JSON.stringify(calls[calls.length-1][1].as_is)==='["v4"]','"Leave it as I typed it" reads the file again that way',JSON.stringify(calls[calls.length-1])); ok(/read just as you typed it/.test($('.r11-look').textContent),'and says so');
 await click($('.r11-asis button')); await sleep(60); ok(!('as_is' in calls[calls.length-1][1]),'"Put it right again" undoes it');
 ok($$('[data-az="aim"]').length===20,'20 kinds of question to choose from',$$('[data-az="aim"]').length); ok($$('#analysePage [role=group] [data-az="aim"]').length===20,'each under a heading');
 const aim=async k=>{ if(!$('[data-az="aim"][data-k="'+k+'"]')) await click('[data-r11="aims"]'); await click('[data-az="aim"][data-k="'+k+'"]'); };
 const sel=async(slot,id)=>click('[data-az="sel"][data-slot="'+slot+'"][data-id="'+id+'"]'), ready=()=>{const b=$('[data-az="go"]'); return !!b&&!b.disabled;}; const go=async()=>{await click('[data-az="go"]'); await sleep(60); return calls[calls.length-1][1];};
 await aim('compare'); ok($$('[data-az="aim"]').length===1,'once chosen, the others fold away'); await sel('y','v5'); await sel('group','v3'); ok(/Welch/.test($('.az80-guess').textContent),'the test named before is the one that is run (Welch)',$('.az80-guess').textContent);
 let s=await go(); ok(s.aim==='compare','a comparison is sent');
 const sure=$('.az80-res .r11-sure'); ok(sure&&/Not very sure/.test(sure.textContent),'the result says how sure it is',sure&&sure.textContent.slice(0,80)); ok(sure.querySelectorAll('.r11-bars .on').length===1,'with one bar of three'); ok(/Not checked/.test(sure.textContent)&&/How the people were chosen/.test(sure.textContent),'and what could not be checked'); ok(!!sure.querySelector('a[href^="https://doi.org/"]'),'and opens its source');
 await aim('partial'); await sel('x','v5'); await sel('x','v7'); await sel('z','v8'); ok(ready(),'"Relate two scores, others held equal" can be started'); s=await go(); ok(JSON.stringify(s.z)==='["v8"]','and sends what is held equal',JSON.stringify(s));
 await aim('raters'); await sel('items','v10'); ok(!ready(),'one rater is not enough'); await sel('items','v11'); await sel('items','v12'); s=await go(); ok(s.items.length===3&&/Intraclass/.test($('.az80-res').textContent),'several raters');
 await aim('equivalent'); await sel('y','v9'); await sel('group','v3'); ok(!ready(),'sameness needs a limit'); await type('#r11Margin','5,5'); ok(ready(),'a limit typed with a comma is taken'); s=await go(); ok(s.margin===5.5,'as 5.5',s.margin);
 await aim('ancova'); await sel('y','v9'); await sel('group','v3'); await sel('z','v8'); s=await go(); ok(s.z[0]==='v8'&&s.group==='v3','groups that started at different levels');
 await aim('accuracy'); await sel('x','v13'); await sel('y','v14'); ok(/really have it/.test($('#analysePage').textContent),'asks which answer means ill'); const ev=$$('[data-r11="event"]').find(b=>b.getAttribute('aria-checked')==='true'); ok(ev&&ev.dataset.k==='Ill','and starts at Ill',ev&&ev.dataset.k); s=await go(); ok(s.event==='Ill','a test judged against the truth');
 await click('[data-r11="event"][data-k="Well"]').catch(()=>{}); ok(js('AZ80.sel.event')==='Well','another answer can be chosen');
 // ---- several studies
 next={columns:F.meta_columns}; await load(); await aim('meta'); ok($('#r11F_a').value==='v2'&&$('#r11F_d').value==='v5','the studies’ figures are found in the order of the file'); ok(ready(),'and can be put together'); ok(!/people in this file/.test($('.r11-look').textContent),'a file of studies is not called a file of few people');
 s=await go(); ok(s.a==='v2'&&s.measure==='RR','sent as a risk ratio'); const fo=$('.az80-res .r11-chart svg'); ok(fo&&fo.querySelectorAll('.r11-row').length===7&&fo.querySelector('.r11-all'),'the picture has every study and the average'); ok(/Sample A 2015/.test(fo.textContent),'by its own name');
 await pick('#r11Meas','MD'); ok(!!$('#r11F_sd1')&&!ready(),'another measure asks for its own figures');
 next={columns:F.surv_columns}; await load(); await aim('survival'); await sel('time','v1'); await sel('event_col','v2'); ok(ready(),'how long until something happens, everyone together'); await sel('group','v3'); s=await go(); ok(s.event==='Yes'&&s.group==='v3','or by group',JSON.stringify(s)); ok($$('.az80-res .r11-line').length===2&&$$('.az80-res .r11-key span').length===2,'two lines and their key');
 ok($$('.az80-res .x96-charts').every(b=>!b.children.length),'the older picture box draws nothing for these');
 ok(a.errs.length===0,'no error on the way',a.errs[0]);
 // ---- results and discussion
 js(`resOpen();R70.w=_r70New();R70.w.title="A study of sleep";R70.w.objectives=["To see"];R70.view="data";_r70Draw();var FD=new FormData();FD.append("file",new File(["a"],"x.csv"),"x.csv");_r70Read(FD,"x.csv")`); await sleep(80);
 ok(!!$('#resPage .r11-look'),'the same look at the file in Results and discussion'); await click('#resPage [data-r11="asis70"]'); await sleep(80); ok(calls[calls.length-1][0]==='read'&&calls[calls.length-1][1]!=='[]','where it can be read as typed too',JSON.stringify(calls[calls.length-1]));
 // ---- the report
 js('RS.cur='+JSON.stringify(F.research)+';_rsRender()'); const rs=$('#rsReport > .r11-sure'); ok(rs&&rs===$('#rsReport').firstElementChild&&/Weak evidence/.test(rs.textContent),'a research report opens with how sure it is'); ok(/GRADE/.test(rs.textContent),'by GRADE'); ok($$('#rsEvidence .r11-show').length===4,'each paper says what its kind of study can show');
 ok(/ · every sentence checked against its paper or its abstract · /.test($('#rsOutMeta').textContent),'when some papers could only be read in their abstract, the report says so',$('#rsOutMeta').textContent);
 js('RS.cur=JSON.parse(JSON.stringify(RS.cur));RS.cur.papers.forEach(function(p){p.read="abstract"});_rsRender()'); ok(/checked against its paper’s abstract · /.test($('#rsOutMeta').textContent),'and when all of them, that too',$('#rsOutMeta').textContent);
 js('RS.cur.papers.forEach(function(p){p.read="paper"});_rsRender()'); ok(/checked against its paper · /.test($('#rsOutMeta').textContent),'papers read whole: checked against the paper',$('#rsOutMeta').textContent);
 js('RS.cur='+JSON.stringify(F.research)+';_rsRender()');
 js('rsCard(-1,3)'); ok(/It asked people once/.test($('#rsCardBody').textContent),'so does its card'); js('rsCardClose()');
 js('RS.cur=Object.assign({},RS.cur,{sure:undefined,at:1,papers:RS.cur.papers.map(function(p){p=Object.assign({},p);delete p.sure;return p})});_rsRender()'); ok(calls.some(c=>c[0]==='sure'),'a report kept from before is rated when it is opened'); ok(!$('#rsReport .x88-ev-level')&&!/How strong is this evidence|point the same way/.test($('#rsReport').textContent),'the older rating, which called four papers strong, is gone'); await sleep(80); ok(!!$('#rsReport > .r11-sure')&&$$('#rsEvidence .r11-show').length===4,'and it says how sure it is once the answer is in');
 // ---- sample size
 js('ssOpen()'); for(const [k,f,want] of [['paired',null,34],['anova',null,159],['chi2',null,88],['regression',null,77],['logistic',null,100]]){ await click('[data-sk="'+k+'"]'); const n=+$('.ss80-out .ss80-steps li:last-child').textContent.replace(/.*= (\d+)$/,'$1'); const srv=F.sizes.find(x=>x.kind===k&&(x.d===.5||x.f===.25&&x.groups===3||x.w===.3&&x.df===1||x.f2===.15&&x.predictors===3)); ok(n===(srv?srv.each*(srv.groups||1):want)||/non-response/.test($('.ss80-steps').textContent),'sample size for '+k+': '+js('_ss80Answer().n'), n); ok(js('_ss80Answer().n')===(srv?srv.each*(srv.groups||1):want),'  as the server works it out',js('_ss80Answer().n')+' '+want); }
 await click('[data-sk="chi2"]'); await type('#ss80_r11_r','3'); await type('#ss80_r11_c','3'); ok(/df = 4/.test($('.ss80-steps').textContent),'the number of answers sets the degrees of freedom'); await type('#ss80_r11_r',''); ok(/Fill in the figures/.test($('.ss80-out').textContent)&&$('#ss80_r11_r').value==='','an empty box asks for a figure and stays empty');
 await click('[data-sk="paired"]'); await click('[data-ssc="r11_es"][data-k="own"]'); await type('#ss80_r11_own','0,35'); ok(js('_ss80Answer().n')>60,'a size typed with a comma is taken',js('_ss80Answer()&&_ss80Answer().n'));
 await click('[data-sk="known"]'); await type('#ss80_N','450'); ok(/What this number can show/.test($('#samplePage').textContent)&&/r = \.2/.test($('.r11-can').textContent),'a number for percentages says which links it could miss',$('.r11-can')&&$('.r11-can').textContent.slice(0,300));
 const P=w.R11P; const bad=F.sizes.filter(x=>P.least(x.kind,x.d||x.f||x.w||x.f2||x.r,x.power||.8,{alpha:x.alpha||.05,df:x.df,groups:x.groups,m:x.predictors})!==x.each); ok(!bad.length,'every one of '+F.sizes.length+' sample sizes is the server’s own',JSON.stringify(bad)); const bd=F.detect.filter(x=>Math.abs(P.detect(x.kind,x.n,.8,{alpha:.05})-x.es)>1e-5); ok(!bd.length,'and what a number can show',JSON.stringify(bd));
 // ---- surveys
 js('v75Open();'); await sleep(40); const f=F.advice_form; js('V75.build={title:"Study habits",intro:"",consent:"",consentOwn:true,parts:'+JSON.stringify(f.sections.map(s=>({title:s.title,qs:s.questions.map(q=>({type:q.type==='scale'?'agree':q.type,text:q.text,options:(q.options||[]).join('\n'),mid:false,min:'',max:''}))})))+'};V75.view="build";_v75Draw()');
 ok(!!$('#surveysPage .r11-adv'),'the survey builder can check the questions'); await click('[data-r11="check"]'); await sleep(40); const sent=calls[calls.length-1][1].form; ok(sent.sections[1].questions[0].id==='1_0'&&sent.sections[1].questions[0].type==='scale','each question goes with its place',JSON.stringify(sent.sections[1].questions[0]));
 ok(/6 things to look at/.test($('.r11-adv').textContent)&&/Question 1/.test($('.r11-adv').textContent)&&/Question 4/.test($('.r11-adv').textContent),'each fault under its question',$('.r11-adv').textContent.slice(0,200));
 await click($$('.r11-adv [data-r11="fix"]')[0]); await sleep(40); ok(js('V75.build.parts[0].qs[0].options')==='15-19\n20-25\n26-30','one press mends overlapping answers',js('V75.build.parts[0].qs[0].options')); await click($$('.r11-adv [data-r11="fix"]').find(b=>/consent/i.test(b.textContent))); ok(/Taking part is your choice/.test(js('V75.build.consent')),'and puts consent words in');
 // ---- interviews
 js('ivOpen()'); await sleep(30); await type('#iv80Qs','Do you like working at night?\n- Why?\nHow do you rest after a night shift? What helps you?\nTell me about your last night shift.'); await click('[data-r11="guide"]'); await sleep(40); ok(calls[calls.length-1][1].guide.length===3&&/Question 1/.test($('.r11-out').textContent),'an interview guide can be checked',$('.r11-out')&&$('.r11-out').textContent.slice(0,160));
 ok(a.errs.length===0,'no error on any of these screens',a.errs[0]);
 const txt=(js('document.querySelector("#samplePage").textContent')+$('#analysePage').textContent+$('#surveysPage').textContent); ok(!/undefined|NaN|\{\w+\}|\bAI\b/.test(txt),'nothing on them reads undefined, NaN, an empty blank or AI',(txt.match(/.{30}(undefined|NaN|\{\w+\}|\bAI\b).{20}/)||[])[0]);
 console.log(fails?fails+' FAILED':'ALL PASS'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL crash',e.stack.slice(0,900));process.exit(1)});
