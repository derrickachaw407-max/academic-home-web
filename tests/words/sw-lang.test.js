// A new version brings the words of the person's language with it, before it is offered, so its first opening speaks that
// language even with no connection; a download of those words that fails never stops the update. Run: node tests/words/sw-lang.test.js
const fs=require('fs'), path=require('path'), vm=require('vm'); const ROOT=path.resolve(__dirname,'../..');
let fails=0; const ok=(c,m,x)=>{console.log((c?'PASS ':'FAIL ')+m+(c?'':'   ['+String(x).slice(0,300)+']')); if(!c) fails++;};
const TYPE={js:'application/javascript',css:'text/css',html:'text/html',woff2:'font/woff2',webp:'image/webp',png:'image/png',jpg:'image/jpeg',svg:'image/svg+xml',webmanifest:'application/manifest+json',txt:'text/plain'};
function run(opt){
  const stores=new Map(), log=[];
  const key=r=>(typeof r==='string'?r:r.url).replace(/^https?:\/\/[^/]+/,'');
  const store=()=>{const m=new Map(); return {
    match:async r=>{const v=m.get(key(r)); return v?v.clone():undefined;}, put:async(r,res)=>{m.set(key(r),res.clone());}, delete:async r=>m.delete(key(r)),
    keys:async()=>[...m.keys()].map(u=>({url:'https://acadhome.vercel.app'+u})), addAll:async rs=>{for(const r of rs){const res=await ctx.fetch(r); if(!res.ok) throw new Error('addAll '+key(r)); m.set(key(r),res);}}, _m:m};};
  const caches={open:async n=>{if(!stores.has(n)) stores.set(n,store()); return stores.get(n);}, keys:async()=>[...stores.keys()], delete:async n=>stores.delete(n), match:async()=>undefined};
  class Req{constructor(u,o){this.url=typeof u==='string'?u:u.url; this.opt=o||{};}}
  const handlers={};
  const ctx={console,URL,TextDecoder,TextEncoder,Response,Headers,setTimeout,clearTimeout,Promise,Set,Map,caches,Request:Req,
    self:{addEventListener:(k,f)=>{handlers[k]=f;},skipWaiting:async()=>{},clients:{matchAll:async()=>[],claim:async()=>{}},registration:{unregister:async()=>{}},location:{origin:'https://acadhome.vercel.app'}},
    fetch:async r=>{const u=key(r).replace(/^https?:\/\/[^/]+/,''); log.push(u); if(opt.fail&&opt.fail.test(u)) throw new TypeError('Failed to fetch');
      const f=path.join(ROOT,u==='/'?'index.html':u.slice(1)); if(!fs.existsSync(f)) return new Response('',{status:404});
      const b=fs.readFileSync(f); return new Response(b,{status:200,headers:{'content-type':TYPE[(u==='/'?'x.html':u).split('.').pop()]||'application/octet-stream','content-length':String(b.length)}});}};
  ctx.self.caches=caches; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(ROOT,'sw.js'),'utf8'),ctx);
  return {ctx,stores,log,handlers,
    install:async()=>{let p; handlers.install({waitUntil:x=>{p=x;}}); await p;},
    activate:async()=>{let p; handlers.activate({waitUntil:x=>{p=x;}}); await p;}};
}
const html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
const named=(k,l)=>{const m=html.match(new RegExp('"'+l+'":"(/p-'+k+'-'+l+'\\.[0-9a-f]{10}\\.js)"')); return m&&m[1];};
const r11=fs.readdirSync(ROOT).find(f=>/^p-r11ar\.[0-9a-f]{10}\.js$/.test(f));
(async()=>{
  // the person's language, as the page tells it (p-x95 writes it where the offline copy keeps its files)
  let t=run({}); await (await t.ctx.caches.open('ah-files')).put('/__ah95-lang',new Response('ar'));
  await t.install(); const kept=await t.ctx.caches.open('ah-files');
  const want=[named('x95w','ar'),named('x95l','ar'),r11&&'/'+r11];
  ok(want.every(Boolean),'this version names the Arabic words, Privacy and Terms, and research words',want);
  for(const u of want) ok(!!(await kept.match(u)),'installing the new version keeps '+u);
  ok(!want.some(Boolean)||!(await kept.match(named('x95w','fr'))),'and no other language\u2019s words');
  await t.activate();
  ok(!!(await kept.match('/__ah95-lang')),'the language the page told is still there after the version takes over');
  for(const u of want) ok(!!(await kept.match(u)),'and so are its words: '+u);

  // those words can't be had: the version still installs
  t=run({fail:/p-x95w-|p-x95l-|p-r11ar/}); await (await t.ctx.caches.open('ah-files')).put('/__ah95-lang',new Response('ar'));
  let done=false, err=''; try{ await t.install(); done=true; }catch(e){ err=e.message; }
  ok(done,'a failed download of the words never stops the new version',err);

  // English, or nothing told: nothing more is downloaded than before
  for(const l of [null,'en']){ t=run({}); if(l) await (await t.ctx.caches.open('ah-files')).put('/__ah95-lang',new Response(l));
    await t.install(); ok(!t.log.some(u=>/p-x95w-|p-x95l-|p-r11[a-z]{2}\./.test(u)),'with '+(l||'no language told')+', no words file is downloaded',t.log.filter(u=>/x95w|x95l|r11[a-z]/.test(u))); }
  console.log(fails?fails+' FAILED':'ALL PASS'); process.exit(fails?1:0);
})().catch(e=>{console.log('FAIL crash',e.stack);process.exit(1)});
