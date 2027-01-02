/* Check files: opens each page as a person does and lists what is wider than the screen, cut, small, covered, tiny, black, or past the foot. */
var PG=window.SWEEP_PAGES||[]; var ROW={projects:'Projects',convert:'Convert a file',pdftools:'PDF tools',activity:'Your files',slides:'Slides',natural:'Humanizer',aid:'AI detector',handout:'Research Book',path:'Research path',surveys:'Survey links',interviews:'Interviews',analyse:'Analyse my data',sample:'Sample size'};
var FN={proof:'proofOpen',kept:'k70Open',scan:'openScan','word-editor':'openWrite',library:'openLibrary',guides:'openGuides',cites:'ccOpen',results:'resOpen',films:'f70Open',correct:'cwOpen',meet:'openMeetings'};
var VW=innerWidth,VH=innerHeight,TOUCH=matchMedia('(pointer:coarse)').matches;
function nm(e){var t=(e.getAttribute('aria-label')||e.title||e.textContent||e.placeholder||e.name||e.id||e.tagName).replace(/\s+/g,' ').trim();return t.slice(0,28);}
function shown(e){var r=e.getBoundingClientRect();if(r.width<1||r.height<1)return null;for(var a=e;a&&a.nodeType==1;a=a.parentElement){var c=getComputedStyle(a);if(c.visibility=='hidden'||c.display=='none'||+c.opacity<0.05)return null;}return r;}
function clipped(e,r){for(var a=e.parentElement;a&&a!=document.body;a=a.parentElement){var c=getComputedStyle(a);if(c.overflowX!='visible'||c.overflowY!='visible'){var q=a.getBoundingClientRect();if(r.right<=q.left+1||r.left>=q.right-1||r.bottom<=q.top+1||r.top>=q.bottom-1)return 'out';if(r.right>q.right+1||r.left<q.left-1)return 'part';}}return '';}
async function openPg(pg){try{closeAll()}catch(e){} try{switchTab('home')}catch(e){} await wait(300);
 try{if(ROW[pg]){switchTab('tools');await wait(300);var name=ROW[pg];var rows=[...document.querySelectorAll('#screen-tools button,#screen-tools [role=button],#screen-tools a')];var e=rows.find(r=>[...r.querySelectorAll('*')].some(k=>!k.children.length&&k.textContent.replace(/\s+/g,' ').trim()===name));if(e)e.click();else switchTab(pg);}
 else if(FN[pg]&&typeof window[FN[pg]]=='function'){var r=window[FN[pg]]();if(r&&r.then)await Promise.race([r,wait(4000)]);} else switchTab(pg);}catch(e){say(pg+' open error '+e.message);}
 await wait(1600); var a=[...document.querySelectorAll('.screen.active')];var s=a.find(x=>x.id=='screen-'+pg)||a[a.length-1];return s;}
function closeAll(){document.querySelectorAll('.modal-backdrop').forEach(m=>{if(m.style.display!='none')m.style.display='none'});}
async function look(pg){var n0=ERRS.length;var s=await openPg(pg);if(!s){say(pg+': nothing open');return;}
 var id=s.id.replace('screen-',''),out=[];if(id!=pg)out.push('opened '+id);
 var txt=(s.innerText||'').replace(/\s+/g,' ').trim();if(txt.length<40)out.push('nearly empty ('+txt.length+')');
 if(document.documentElement.scrollWidth>VW+1)out.push('page wider '+document.documentElement.scrollWidth);
 var all=[...s.querySelectorAll('*')],wide=[],cut=[],small=[],tiny=[],black=[],cov=[];
 var tap='button,a[href],[role=button],input:not([type=hidden]),select,textarea,[tabindex="0"]';
 all.forEach(function(e){var r=shown(e);if(!r)return;var c=getComputedStyle(e);
  var leaf=[...e.childNodes].some(n=>n.nodeType==3&&n.textContent.trim().length>1);
  if((r.right>VW+1||r.left<-1)&&!clipped(e,r)&&c.position!='fixed')wide.push(nm(e)+'@'+Math.round(r.left)+'-'+Math.round(r.right));
  if(leaf){if((e.scrollWidth>e.clientWidth+1&&c.overflowX!='visible')||(c.webkitLineClamp&&c.webkitLineClamp!='none'&&e.scrollHeight>e.clientHeight+2))cut.push(nm(e));
   var fs=parseFloat(c.fontSize)*(parseFloat(getComputedStyle(document.documentElement).zoom)||1);if(fs<12)tiny.push(nm(e)+' '+fs);
   if(c.color=='rgb(0, 0, 0)'&&!e.closest('.we-doc,#weDoc,.rz3-paper,.rzc-paper,[contenteditable]'))black.push(nm(e));}
  if(e.matches(tap)&&clipped(e,r)!='out'){if(TOUCH&&(r.width<43.5||r.height<43.5)&&!(e.type=='file'))small.push(nm(e)+' '+Math.round(r.width)+'x'+Math.round(r.height));
   var x=r.left+r.width/2,y=r.top+r.height/2;if(x>0&&x<VW&&y>0&&y<VH){var h=document.elementFromPoint(x,y);if(h&&h!=e&&!e.contains(h)&&!h.contains(e)){var t=h.closest(tap)||h;if(!t.contains(e))cov.push(nm(e)+' under '+nm(t));}}}});
 // scroll to the end of the biggest scroller and see whether the last control is reachable
 var sc=[s,...s.querySelectorAll('*')].filter(e=>{var c=getComputedStyle(e);return /auto|scroll/.test(c.overflowY)&&e.scrollHeight>e.clientHeight+4}).sort((a,b)=>b.scrollHeight-a.scrollHeight)[0]||document.scrollingElement;
 sc.scrollTop=1e6;await wait(500);var last=[...s.querySelectorAll(tap)].map(e=>[e,shown(e)]).filter(p=>p[1]&&clipped(p[0],p[1])!='out');var low=last.filter(p=>p[1].bottom>VH+1&&p[1].top<VH+400);if(low.length)out.push('past the foot after scrolling: '+low.slice(0,3).map(p=>nm(p[0])+'@'+Math.round(p[1].bottom)).join(', '));
 var fb=[];last.forEach(p=>{var x=p[1].left+p[1].width/2,y=p[1].top+p[1].height/2;if(!(y>0&&y<VH&&x>0&&x<VW))return;var h=document.elementFromPoint(x,y);if(h&&!p[0].contains(h)&&!h.contains(p[0])&&!(h.closest(tap)||h).contains(p[0]))fb.push(nm(p[0])+' under '+(h.id||h.className||h.tagName).toString().slice(0,30)+'@'+Math.round(y))});if(fb.length)out.push('covered at the end: '+fb.slice(0,3).join(', '));
 sc.scrollTop=0;
 function L(k,a,n){if(a.length)out.push(k+' '+a.length+': '+a.slice(0,n||4).join(' | '));}
 L('wider than screen',wide,3);L('cut',cut,4);L('under 44',small,5);L('covered',cov,4);L('under 12px',tiny,3);L('black',black,3);
 if(ERRS.length>n0)out.push('errors: '+ERRS.slice(n0).join(' ; ').slice(0,200));
 say(pg+': '+(out.length?out.join(' || '):'clean'));}
if(window.SWEEP_SHOW){var sh=await openPg(window.SWEEP_SHOW);if(window.SWEEP_JS)try{await window.SWEEP_JS(sh)}catch(e){say('show step: '+e.message)}say('shown '+(sh?sh.id:'none'));return;}
for(var i=0;i<PG.length;i++){try{await look(PG[i])}catch(e){say(PG[i]+' sweep error '+e.message)}}
say('sweep done');
