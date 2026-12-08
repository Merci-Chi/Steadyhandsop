(()=>{'use strict';
 const button=document.getElementById('developer-contact'),dialog=document.getElementById('developer-dialog'),form=document.getElementById('developer-form'),success=document.getElementById('dc-success'),error=document.getElementById('dc-error'),submit=form.querySelector('[type=submit]');
 const site=new URLSearchParams(location.search).get('site')||'';
 const fallback=site.replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
 const config=window.STEADY_HANDS?.customPreviews||[];
 const configured=config.find(x=>x.path==='sites/'+site+'/')?.name;
 let business=configured||fallback,submitting=false,requestId=null;
 const frame=document.getElementById('site-frame');
 frame.addEventListener('load',()=>{if(configured)return;try{const title=frame.contentDocument?.title?.split('|')[0].trim();if(title)business=title.slice(0,160)}catch{}});
 function syncMethod(){const sms=form.elements.method.value==='text',input=form.elements.contact;document.querySelector('#dc-contact-label span').textContent=sms?'Phone number':'Email address';input.type=sms?'tel':'email';input.autocomplete=sms?'tel':'email';input.value='';input.placeholder=sms?'(555) 123-4567':'you@example.com'}
 form.querySelectorAll('[name=method]').forEach(el=>el.addEventListener('change',syncMethod));
 button.addEventListener('click',()=>{form.reset();syncMethod();requestId=crypto.randomUUID();form.elements.businessName.value=business;form.elements.previewCode.value=button.dataset.previewCode||site.toUpperCase();const name=button.dataset.developerName||'Kiara';document.getElementById('dc-name').textContent=name;submit.textContent='Send to '+name;error.textContent='';form.hidden=false;success.hidden=true;dialog.showModal();});
 function close(){if(!submitting)dialog.close()}
 dialog.querySelector('.dc-close').onclick=close;dialog.querySelector('.dc-done').onclick=close;dialog.addEventListener('cancel',e=>{if(submitting)e.preventDefault()});
 form.addEventListener('submit',async e=>{e.preventDefault();if(submitting||!form.reportValidity())return;submitting=true;submit.disabled=true;error.textContent='';const original=submit.textContent;submit.textContent='Sending…';
 try{const res=await fetch('https://glonbvrcudwuzjundrii.supabase.co/functions/v1/preview-developer-request',{method:'POST',headers:{'Content-Type':'application/json','apikey':'sb_publishable_VZbed_uuOXSE744UrAfHXw_z2xDdYtr'},body:JSON.stringify({requestId,site,fullName:form.elements.fullName.value.trim(),businessName:form.elements.businessName.value.trim(),method:form.elements.method.value,contact:form.elements.contact.value.trim(),message:form.elements.message.value.trim(),website:form.elements.website.value}),signal:AbortSignal.timeout(20000)});const data=await res.json();if(!res.ok||data.ok!==true)throw Error(data.error||'Unable to send your message. Please try again.');form.hidden=true;success.hidden=false;success.querySelector('button').focus()}catch(e){error.textContent=e.message||'Unable to send your message. Please try again.'}finally{submitting=false;submit.disabled=false;submit.textContent=original}});
})();