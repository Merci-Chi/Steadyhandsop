/* Native horizontal review carousel; public read-only records, no private client data. */
(()=>{
'use strict';
const section=document.getElementById('reviews');if(!section)return;
const track=section.querySelector('.sh-gr-grid'),prev=section.querySelector('.sh-gr-prev'),next=section.querySelector('.sh-gr-next'),pause=section.querySelector('.sh-gr-pause'),rating=section.querySelector('#sh-gr-rating'),dialog=section.querySelector('.sh-gr-dialog');
const config=window.STEADY_HANDS||{},motion=matchMedia('(prefers-reduced-motion: reduce)');
let rows=[],count=0,loop=false,step=0,period=0,timer,settle,paused=motion.matches,hover=false,focus=false,scrolling=false,resizeTimer;
const el=(tag,cl,text)=>{const n=document.createElement(tag);if(cl)n.className=cl;if(text!==undefined)n.textContent=text;return n;};
function safeLink(raw){try{const s=String(raw||'').trim();if(!s||/\s/.test(s)||(/^[a-z][a-z0-9+.-]*:/i.test(s)&&!/^https?:\/\//i.test(s)))return null;const u=new URL(/^https?:\/\//i.test(s)?s:'https://'+s);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password&&u.hostname.includes('.')?u:null;}catch{return null;}}
const fallbackLogo='/images/logo.png';
function brandVisual(r,expanded=false){
 const logo=safeLink(r.logo_url),site=(r.site_urls||[]).map(safeLink).find(Boolean);
 const hasLogo=logo?.protocol==='https:';
 const wrap=el(site?'a':'span','sh-gr-logo');
 if(site){wrap.href=site.href;wrap.target='_blank';wrap.rel='noopener noreferrer';wrap.setAttribute('aria-label','Visit '+(r.business_name||r.author)+' website');}
 const img=el('img');img.alt=site?'':hasLogo?(r.business_name||r.author)+' logo':'Steady Hands logo';img.width=72;img.height=72;img.loading=expanded?'eager':'lazy';img.decoding='async';img.referrerPolicy='no-referrer';
 if(hasLogo){img.addEventListener('error',()=>{img.alt=site?'':'Steady Hands logo';img.src=fallbackLogo;},{once:true});}
 img.src=hasLogo?logo.href:fallbackLogo;wrap.append(img);return wrap;
}
function reviewPerson(r,expanded=false){
 const person=el('div','sh-gr-person'),author=el('div','sh-gr-author'),name=el('h3','',r.author),date=el('time','',new Date(r.reviewed_on+'T12:00:00').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}));date.dateTime=r.reviewed_on;name.translate=false;
 if(expanded)name.id='sh-gr-dialog-title';
 author.append(name);if(r.business_name&&r.business_name!==r.author){const company=el('span','sh-gr-business',r.business_name);company.translate=false;author.append(company);}
 person.append(brandVisual(r,expanded),author,stars(r.rating),date);return person;
}
function siteFooter(r){
 const footer=el('div','sh-gr-footer'),links=el('div','sh-gr-sites');
 for(const raw of r.site_urls||[]){const u=safeLink(raw);if(!u)continue;const a=el('a','',u.hostname.replace(/^www\./,'')+(u.pathname==='/'?'':u.pathname)+' ↗');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';a.title=u.href;links.append(a);}
 if(!links.childElementCount)return null;footer.append(links);return footer;
}
function servicesBlock(r){
 if(!Array.isArray(r.services)||!r.services.length)return null;
 const box=el('div','sh-gr-services'),label=el('strong','','Services provided'),list=el('ul','');
 for(const item of r.services){if(typeof item==='string'&&item.trim())list.append(el('li','',item));}
 if(!list.childElementCount)return null;box.append(label,list);return box;
}
function stars(n){const s=el('span','sh-gr-stars','★'.repeat(n)+'☆'.repeat(5-n));s.setAttribute('role','img');s.setAttribute('aria-label',n+' out of 5 stars');return s;}
const dialogLayout=dialog.querySelector('.sh-gr-dialog-layout'),dialogPerson=dialog.querySelector('.sh-gr-dialog-person'),dialogBody=dialog.querySelector('.sh-gr-dialog-body'),dialogDetails=dialog.querySelector('.sh-gr-dialog-details'),dialogPosition=dialog.querySelector('.sh-gr-dialog-position'),dialogClose=dialog.querySelector('.sh-gr-dialog-close'),dialogPrev=dialog.querySelector('.sh-gr-dialog-prev'),dialogNext=dialog.querySelector('.sh-gr-dialog-next');
let dialogIndex=0,touchStart=null,wheelTotal=0,wheelLast=0,wheelLocked=false;
function renderFull(index){
 if(!rows.length)return;
 dialogIndex=((index%rows.length)+rows.length)%rows.length;
 const r=rows[dialogIndex];dialogPerson.replaceChildren(reviewPerson(r,true));dialogBody.textContent=r.body;
 dialogDetails.replaceChildren();const services=servicesBlock(r),footer=siteFooter(r);if(services)dialogDetails.append(services);if(footer)dialogDetails.append(footer);
 dialogPosition.textContent='Review '+(dialogIndex+1)+' of '+rows.length;
 dialogPrev.hidden=dialogNext.hidden=rows.length<=1;dialogLayout.scrollTop=0;
}
function showFull(r){const index=rows.indexOf(r);if(index<0)return;renderFull(index);if(!dialog.open){dialog.showModal();dialogClose.focus({preventScroll:true});}}
function navigateFull(direction){if(dialog.open&&rows.length>1)renderFull(dialogIndex+direction);}
dialogClose.addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
dialogPrev.addEventListener('click',()=>navigateFull(-1));dialogNext.addEventListener('click',()=>navigateFull(1));
dialog.addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();e.stopPropagation();navigateFull(e.key==='ArrowRight'?1:-1);}});
dialog.addEventListener('touchstart',e=>{touchStart=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY}:null;},{passive:true});
dialog.addEventListener('touchend',e=>{if(!touchStart||!e.changedTouches.length){touchStart=null;return;}const t=e.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;touchStart=null;if(Math.abs(dx)>=55&&Math.abs(dx)>Math.abs(dy)*1.4)navigateFull(dx<0?1:-1);},{passive:true});
dialog.addEventListener('touchcancel',()=>{touchStart=null;},{passive:true});
// Horizontal trackpad gestures change one review per gesture, while vertical scrolling remains native.
dialog.addEventListener('wheel',e=>{if(e.ctrlKey||Math.abs(e.deltaX)<=Math.abs(e.deltaY)*1.25)return;e.preventDefault();const now=performance.now();if(now-wheelLast>180){wheelTotal=0;wheelLocked=false;}wheelLast=now;if(wheelLocked)return;wheelTotal+=e.deltaX*(e.deltaMode===1?16:e.deltaMode===2?100:1);if(Math.abs(wheelTotal)>=50){wheelLocked=true;navigateFull(wheelTotal>0?1:-1);}},{passive:false});
dialog.addEventListener('close',()=>{touchStart=null;wheelTotal=0;wheelLast=0;wheelLocked=false;});
function card(r,clone=false){
 const article=el('article','sh-gr-card'),person=reviewPerson(r),content=el('div','sh-gr-content');
 const body=el('blockquote','',r.body);body.translate=false;const more=el('button','sh-gr-more','Read more');more.type='button';more.addEventListener('click',()=>showFull(r));
 content.append(body,more);const services=servicesBlock(r),footer=siteFooter(r);if(services)content.append(services);if(footer)content.append(footer);article.append(person,content);
 // Open from any non-interactive area without hijacking independent links or horizontal swipes.
 let pressAt=null,moved=false;
 article.addEventListener('pointerdown',e=>{pressAt={x:e.clientX,y:e.clientY};moved=false;});
 article.addEventListener('pointermove',e=>{if(pressAt&&Math.hypot(e.clientX-pressAt.x,e.clientY-pressAt.y)>10)moved=true;},{passive:true});
 article.addEventListener('pointerup',()=>{pressAt=null;},{passive:true});
 article.addEventListener('pointercancel',()=>{pressAt=null;moved=true;},{passive:true});
 article.addEventListener('click',e=>{
  if(e.defaultPrevented||e.button!==0||e.target.closest('a,button,input,select,textarea,[role="button"],[contenteditable]')||(e.detail>0&&moved))return;
  const selection=window.getSelection();if(selection&&!selection.isCollapsed&&article.contains(selection.anchorNode))return;
  if(!clone)more.focus({preventScroll:true});showFull(r);
 });
 if(clone){article.setAttribute('aria-hidden','true');article.querySelectorAll('a,button').forEach(a=>a.tabIndex=-1);}
 return article;
}
function measure(){const first=track.children[0],second=track.children[1];step=second?second.offsetLeft-first.offsetLeft:first?.getBoundingClientRect().width||0;period=step*count;}
function normalize(){if(!loop||!period)return;const index=Math.round(track.scrollLeft/step);if(index<count||index>=count*2){const centered=(count+((index%count)+count)%count)*step;track.scrollTo({left:centered,behavior:'instant'});}}
function move(dir){if(!loop||!step)return;normalize();scrolling=true;track.scrollBy({left:dir*step,behavior:motion.matches?'instant':'smooth'});clearTimeout(settle);settle=setTimeout(()=>{scrolling=false;normalize();},650);}
function setPause(){pause.textContent=paused?'Resume automatic scrolling':'Pause automatic scrolling';}
function autoplay(){clearInterval(timer);if(!loop||paused)return;timer=setInterval(()=>{if(!hover&&!focus&&!scrolling&&!document.hidden&&!dialog.open)move(1);},5000);}
function render(){
 const index=period&&step?Math.round((track.scrollLeft-period)/step):0;count=rows.length;
 const visible=Number(getComputedStyle(section.querySelector('.sh-gr-carousel')).getPropertyValue('--gr-visible'))||3;loop=count>visible;
 const bars=loop?[...rows.map(r=>card(r,true)),...rows.map(r=>card(r)),...rows.map(r=>card(r,true))]:rows.map(r=>card(r));
 track.replaceChildren(...bars);measure();track.scrollTo({left:loop?period+(((index%count)+count)%count)*step:0,behavior:'instant'});
 for(const article of bars){const body=article.querySelector('blockquote');article.querySelector('.sh-gr-more').textContent=body.scrollHeight>body.clientHeight+1?'Read more':'View review';}
 prev.hidden=next.hidden=pause.hidden=!loop;setPause();autoplay();
}
prev.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
pause.addEventListener('click',()=>{paused=!paused;setPause();autoplay();});
track.addEventListener('scroll',()=>{scrolling=true;clearTimeout(settle);settle=setTimeout(()=>{scrolling=false;normalize();},180);},{passive:true});
track.addEventListener('keydown',e=>{if(e.target!==track)return;if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(e.key==='ArrowRight'?1:-1);}});
section.querySelector('.sh-gr-carousel').addEventListener('pointerenter',()=>hover=true);section.querySelector('.sh-gr-carousel').addEventListener('pointerleave',()=>hover=false);
section.addEventListener('focusin',()=>focus=true);section.addEventListener('focusout',e=>{if(!section.contains(e.relatedTarget))focus=false;});
motion.addEventListener?.('change',()=>{paused=motion.matches;setPause();autoplay();});
window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(rows.length)render();},160);});
async function load(){
 try{
  const url=new URL('/rest/v1/sh_website_reviews',config.supabaseUrl);url.search=new URLSearchParams({select:'author,reviewed_on,rating,body,site_urls,business_name,logo_url,services',published:'eq.true',order:'sort_order.asc,reviewed_on.desc,id.asc'});
  let offset=0;for(;;){url.searchParams.set('offset',offset);url.searchParams.set('limit',100);const answer=await fetch(url,{headers:{apikey:config.supabaseAnonKey,Authorization:'Bearer '+config.supabaseAnonKey},cache:'no-store'});if(!answer.ok)throw Error('Reviews unavailable');const data=await answer.json();if(!Array.isArray(data))throw Error('Invalid reviews');rows.push(...data);if(data.length<100)break;offset+=data.length;}
  if(!rows.length){track.replaceChildren(el('p','sh-gr-status','See our reviews on Google.'));return;}
  const average=(rows.reduce((n,r)=>n+r.rating,0)/rows.length).toFixed(1);rating.replaceChildren(el('strong','',average),stars(Math.round(Number(average))),el('span','',rows.length+' Google review'+(rows.length===1?'':'s')));
  render();
 }catch(e){track.replaceChildren(el('p','sh-gr-status','Reviews are temporarily unavailable here. You can still view them on Google.'));console.warn('Website reviews:',e);}
}
load();
})();