const fs=require('fs'),path=require('path');
// jsdom is the one package these tests need: say where it is in JSDOM_AT if it isn't found from here
const {JSDOM,VirtualConsole}=require(process.env.JSDOM_AT||'jsdom');
const ROOT=process.env.WEBROOT||path.resolve(__dirname,'../..');
exports.boot=async function(opt){
  opt=opt||{};
  const vc=new VirtualConsole(); const errs=[]; vc.on('jsdomError',e=>errs.push(String(e.detail&&e.detail.stack||e.message).slice(0,400))); vc.on('error',(...a)=>errs.push('console '+a.join(' ').slice(0,300)));
  let html=fs.readFileSync(path.join(ROOT,'index.html'),'utf8');
  html=html.replace(/<script\b([^>]*?)\ssrc="([^"]+)"([^>]*)><\/script>/g,(m,x,src,y)=>{const f=path.join(ROOT,src.replace(/^\//,'').split('?')[0]); if(/^https?:/.test(src)||!fs.existsSync(f)) return ''; return '<script>'+fs.readFileSync(f,'utf8').replace(/<\/script/gi,'<\\/script')+'\n<\/script>';});
  html=html.replace(/<link\b[^>]*rel="(?:stylesheet|preload)"[^>]*>/g,'');
  const dom=new JSDOM(html,{url:'https://acadhome.vercel.app/',runScripts:'dangerously',pretendToBeVisual:true,virtualConsole:vc,beforeParse(w){
    w.matchMedia=q=>({matches:false,media:q,addListener(){},removeListener(){},addEventListener(){},removeEventListener(){}});
    w.scrollTo=()=>{}; w.Element.prototype.scrollIntoView=()=>{}; w.HTMLElement.prototype.scrollTo=()=>{}; w.CSS=w.CSS||{}; w.CSS.escape=w.CSS.escape||(s=>String(s).replace(/[^\w-]/g,c=>'\\'+c)); w.CSS.supports=()=>false;
    w.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}}; w.ResizeObserver=class{observe(){}unobserve(){}disconnect(){}};
    w.HTMLCanvasElement.prototype.getContext=()=>null; w.HTMLMediaElement.prototype.play=()=>Promise.resolve(); w.HTMLMediaElement.prototype.pause=()=>{}; w.HTMLMediaElement.prototype.load=()=>{};
    w.localStorage.setItem('mc_auth_token','t'); w.localStorage.setItem('mc_user',JSON.stringify({id:7,name:'Ama Test',email:'ama@example.com',plan:'year',email_verified:true}));
    for(const k in opt.ls||{}) w.localStorage.setItem(k,opt.ls[k]);
    w.CALLS=[];
    w.fetch=function(u,o){ o=o||{}; const p=String(u).replace(/^https?:\/\/[^/]+/,''); let b=o.body; w.CALLS.push([p,o.method||'GET',b]);
      let r=opt.answer?opt.answer(p,o,w):null; if(r===null||r===undefined) r={};
      const st=r.__status||200; const mk=()=>({ok:st<300,status:st,headers:new w.Headers?new w.Headers():{get(){return null}},json:()=>Promise.resolve(JSON.parse(JSON.stringify(r))),text:()=>Promise.resolve(JSON.stringify(r)),blob:()=>Promise.resolve(new w.Blob([''])),clone(){return mk()}}); return Promise.resolve(mk()); };
    if(opt.noXHR!==false) w.XMLHttpRequest=undefined;
    if(!w.Headers) w.Headers=class{get(){return null}set(){}append(){}};
  }});
  await new Promise(r=>{ dom.window.addEventListener('load',()=>setTimeout(r,opt.wait||600)); setTimeout(r,20000); });
  return {dom,w:dom.window,d:dom.window.document,errs,js:s=>dom.window.eval(s),sleep:ms=>new Promise(r=>setTimeout(r,ms))};
};
