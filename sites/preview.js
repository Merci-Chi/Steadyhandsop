(()=>{'use strict';const p=new URLSearchParams(location.search),site=p.get('site')||'',status=document.getElementById('status'),frame=document.getElementById('site-frame'),approve=document.getElementById('approve');if(!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,100}$/.test(site)){status.textContent='Invalid preview link. Please contact Steady Hands.';return}if(p.get('portal_embed')==='1')document.getElementById('preview-bar').hidden=true;const known={greenhousewaterheaters:'SHS-GHWH26M9R7Q2'};const login=new URL('https://portal.steadyhandsop.com/login.html');login.searchParams.set('approve','1');login.searchParams.set('preview',known[site]||site.toUpperCase());approve.href=login.href;
 const developerProfiles={default:{name:'Kiara',email:'kiara@steadyhandsop.com'}};
 const developer=developerProfiles[site.toLowerCase()]||developerProfiles.default;
 const contact=document.getElementById('developer-contact');document.getElementById('developer-name').textContent=developer.name;contact.href='mailto:'+developer.email+'?subject='+encodeURIComponent('Website preview: '+site);

 // Same-origin preview cursor boundary. Do not alter the published site's files.
 const bar=document.getElementById('preview-bar');
 let cleanup=()=>{}, activeDoc=null;
 function hideCursor(){
   if(!activeDoc)return;
   activeDoc.documentElement.classList.add('sh-preview-pointer-out');
   activeDoc.querySelectorAll('.custom-cursor,#customCursor').forEach(el=>el.classList.remove('is-visible','is-down'));
 }
 function installBoundary(){
   cleanup();activeDoc=null;
   try{
     const doc=frame.contentDocument;if(!doc||!doc.documentElement)return;
     activeDoc=doc;
     const style=doc.createElement('style');
     style.textContent='html.sh-preview-pointer-out .custom-cursor,html.sh-preview-pointer-out #customCursor{opacity:0!important;visibility:hidden!important;transition:none!important}';
     (doc.head||doc.documentElement).append(style);
     const show=e=>{if(e.pointerType&&e.pointerType!=='mouse')return;doc.documentElement.classList.remove('sh-preview-pointer-out')};
     const leave=()=>hideCursor();
     doc.addEventListener('pointermove',show,true);
     doc.documentElement.addEventListener('pointerleave',leave);
     doc.defaultView.addEventListener('blur',leave);
     cleanup=()=>{doc.removeEventListener('pointermove',show,true);doc.documentElement.removeEventListener('pointerleave',leave);doc.defaultView?.removeEventListener('blur',leave);style.remove()};
     hideCursor();
   }catch{} // External pages cannot be accessed by the wrapper.
 }
 frame.addEventListener('load',installBoundary);
 frame.addEventListener('pointerleave',hideCursor);
 bar.addEventListener('pointerenter',hideCursor);
 bar.addEventListener('pointermove',hideCursor);
 window.addEventListener('blur',hideCursor);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)hideCursor()});

const url=new URL('./'+encodeURIComponent(site)+'/',location.href);fetch(url,{method:'HEAD',credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Unavailable');frame.src=url.href;frame.hidden=false;status.hidden=true;approve.hidden=false;contact.hidden=false;document.title=site+' | Steady Hands Preview'}).catch(()=>{status.textContent='This website preview could not be loaded. Please contact Steady Hands.'})})();