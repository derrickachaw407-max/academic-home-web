// The saved language when its words did not come with the page (a weak connection, the first opening of a new version
// with none): the page stays English and left to right, asks for the words again, and puts them in when they come,
// without touching what is being typed. Run: node tests/words/saved.test.js   (needs jsdom, see tests/research11/boot.js)
const {boot}=require('../research11/boot'), fs=require('fs'), path=require('path'); const ROOT=path.resolve(__dirname,'../..');
let fails=0; const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(c?'':'   ['+String(x).slice(0,300)+']')); if(!c) fails++;};
// a line of the app's own pages that the language code turns: how many times it stands in English, and in the language
const leaf=(d,t)=>[...d.querySelectorAll('body *')].filter(e=>!e.children.length&&e.textContent.trim()===t).length;
const turned=(a,l)=>{const tr=a.js('(window.AH95W||{})["'+l+'"]&&AH95W["'+l+'"]["Convert a file"]'); return !!tr&&leaf(a.d,tr)>=5;};
const words=l=>fs.readFileSync(path.join(ROOT,fs.readdirSync(ROOT).find(f=>new RegExp('^p-x95w-'+l+'\\.[0-9a-f]{10}\\.js$').test(f))),'utf8');
// the downloads the page asked for after it opened (the one written into the page as it loaded has no handler)
const asked=(d,l)=>[...d.querySelectorAll('script[src*="p-x95w-'+l+'."]')].filter(s=>typeof s.onload==='function');
const open=()=>boot({ls:{ah95_lang:'ar'},wait:400});
(async()=>{
  // 1. the words are missing at opening
  let a=await open(), {w,d,js,sleep}=a, H=d.documentElement;
  ok(leaf(d,'Convert a file')>0,'the page stands in English meanwhile');
  ok(H.getAttribute('dir')==='ltr'&&H.getAttribute('lang')==='en','while the words are missing the page is English and left to right',H.getAttribute('lang')+' '+H.getAttribute('dir'));
  ok(js('x95.lang()')==='en','the other parts of the app are told English meanwhile',js('x95.lang()'));
  ok(asked(d,'ar').length===1,'the words are asked for again, once',asked(d,'ar').length);
  // 2. typed words in Ramz's box while they come
  const box=d.getElementById('remyInput'); box.value='My question about cells'; box.focus(); box.setSelectionRange(3,11);
  js(words('ar')); const sc=asked(d,'ar')[0]; if(sc) sc.onload(); await sleep(150);
  ok(H.getAttribute('dir')==='rtl'&&H.getAttribute('lang')==='ar','once they come the page turns right to left, in Arabic',H.getAttribute('lang')+' '+H.getAttribute('dir'));
  ok(turned(a,'ar')&&js('x95.lang()')==='ar','and the words are put in',js('x95.lang()')+' '+leaf(d,'Convert a file'));
  ok(box.value==='My question about cells','what was typed in Ramz\u2019s box is as it was',box.value);
  ok(d.activeElement===box&&box.selectionStart===3&&box.selectionEnd===11,'the box keeps the caret and what was chosen',d.activeElement&&d.activeElement.id+' '+box.selectionStart+'-'+box.selectionEnd);
  a.dom.window.close();

  // 3. typed words in a document being written (the Word editor's kind of box) while they come
  a=await open(); ({w,d,js,sleep}=a);
  if(!('isContentEditable' in w.HTMLElement.prototype)) Object.defineProperty(w.HTMLElement.prototype,'isContentEditable',{get(){return !!this.closest('[contenteditable="true"],[contenteditable=""]');}});
  const ed=d.createElement('div'); ed.className='doc-body'; ed.setAttribute('contenteditable','true'); ed.innerHTML='<p>Chapter one begins here</p>'; d.body.appendChild(ed); await sleep(50);
  ed.focus(); const sel=w.getSelection(), r=d.createRange(), tx=ed.firstChild.firstChild; r.setStart(tx,8); r.setEnd(tx,11); sel.removeAllRanges(); sel.addRange(r);
  js(words('ar')); const sc2=asked(d,'ar')[0]; if(sc2) sc2.onload(); await sleep(150);
  ok(ed.innerHTML==='<p>Chapter one begins here</p>','the document\u2019s words are as they were',ed.innerHTML);
  const r2=sel.rangeCount&&sel.getRangeAt(0);
  ok(r2&&r2.startContainer===tx&&r2.startOffset===8&&r2.endOffset===11,'the caret in the document is where it was',r2&&(r2.startOffset+'-'+r2.endOffset));
  ok(turned(a,'ar'),'and the words around it are put in');
  a.dom.window.close();

  // 4. a download that fails is asked for again when the connection comes back, and when the language is chosen again
  a=await open(); ({w,d,js,sleep}=a);
  let s1=asked(d,'ar')[0]; if(s1) s1.onerror(); await sleep(20);
  w.dispatchEvent(new w.Event('online')); await sleep(20);
  ok(asked(d,'ar').length===1&&asked(d,'ar')[0]!==s1,'when the connection comes back it is asked for again',asked(d,'ar').length);
  const s2=asked(d,'ar')[0]; if(s2) s2.onerror(); await sleep(20);
  js('x95.set("ar")'); await sleep(20);
  ok(asked(d,'ar').length===1&&asked(d,'ar')[0]!==s2,'choosing the same language again asks for its words again',asked(d,'ar').length);
  js(words('ar')); const s3=asked(d,'ar')[0]; if(s3) s3.onload(); await sleep(150);
  ok(d.documentElement.getAttribute('dir')==='rtl'&&turned(a,'ar'),'and they are put in when they come');
  a.dom.window.close();

  // 5. choosing a language the usual way is as before: its words are fetched, then shown; English again puts English back
  a=await boot({ls:{ah95_lang:'en'},wait:400}); ({d,js}=a);
  js('x95.set("fr")'); await a.sleep(20); a.w.eval(words('fr')); const sf=asked(d,'fr')[0]; if(sf) sf.onload(); await a.sleep(150);
  ok(d.documentElement.getAttribute('lang')==='fr'&&js('x95.lang()')==='fr'&&turned(a,'fr'),'French, once its words are there, shows in French',d.documentElement.getAttribute('lang'));
  js('x95.set("en")'); await a.sleep(50);
  ok(d.documentElement.getAttribute('lang')==='en'&&d.documentElement.getAttribute('dir')==='ltr'&&leaf(d,'Convert a file')>0,'and English again when English is chosen');
  a.dom.window.close();

  console.log(fails?fails+' FAILED':'ALL PASS'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL crash',e.stack);process.exit(1)});
