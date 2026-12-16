'use strict';
(()=>{
const form=document.getElementById('website-questionnaire');
const serviceList=document.getElementById('service-list');
const addService=document.getElementById('add-service');
const message=document.getElementById('form-message');
const submitButton=document.getElementById('submit-button');
const config=window.STEADY_HANDS||{};

const wizardSections=[...form.querySelectorAll(':scope > .section')].filter(section=>!section.classList.contains('questionnaire-submit-section'));
const wizardStepLabel=document.getElementById('questionnaire-step-label');
const wizardStepTitle=document.getElementById('questionnaire-step-title');
const wizardProgressBar=document.getElementById('questionnaire-progress-bar');
const wizardTitles=['Your business','Contact details','Your online presence','Your services','Your style','Final details'];
let wizardStep=0;

function wizardValidation(step){
  const section=wizardSections[step];
  const required=[...section.querySelectorAll('input[required],textarea[required],select[required]')];
  for(const field of required){
    if(!field.checkValidity()){
      field.reportValidity();
      return false;
    }
  }
  if(step===0&&!String(form.querySelector('[name="category"]')?.value||'').trim()){
    document.getElementById('business-category-toggle')?.focus();
    return 'Choose your business category before continuing.';
  }
  if(step===1){
    const phone=String(form.querySelector('[name="phone"]')?.value||'').replace(/\D/g,'');
    if(phone.length!==10){
      form.querySelector('[name="phone"]')?.focus();
      return 'Enter a complete 10-digit phone number.';
    }
  }
  if(step===3){
    const services=[...section.querySelectorAll('input[name="service"]')].map(input=>input.value.trim()).filter(Boolean);
    if(!services.length)return 'Add at least one service before continuing.';
  }
  if(step===4&&!String(form.querySelector('[name="primaryColor"]')?.value||'').trim()){
    return 'Choose your primary color and shade before continuing.';
  }
  return true;
}

function renderWizard(move=true){
  wizardSections.forEach((section,index)=>{
    section.classList.toggle('wizard-active',index===wizardStep);
    section.setAttribute('aria-hidden',String(index!==wizardStep));

    let badge=section.querySelector('.wizard-question-number');
    if(!badge){
      badge=document.createElement('div');
      badge.className='wizard-question-number';
      badge.innerHTML='<i class="bi bi-stars"></i><span>Question '+(index+1)+'</span>';
      section.prepend(badge);
    }

    let error=section.querySelector('.wizard-error');
    if(!error){
      error=document.createElement('p');
      error.className='wizard-error';
      error.setAttribute('role','alert');
      section.appendChild(error);
    }

    let controls=section.querySelector('.wizard-controls');
    if(!controls){
      controls=document.createElement('div');
      controls.className='wizard-controls';
      controls.innerHTML=
        (index>0?'<button class="wizard-back" type="button"><i class="bi bi-arrow-left"></i> Back</button>':'<span></span>')+
        '<button class="wizard-next" type="button">'+
        (index===wizardSections.length-1?'Submit Website Request <i class="bi bi-arrow-right"></i>':'Continue <i class="bi bi-arrow-right"></i>')+
        '</button>';
      section.appendChild(controls);
      controls.querySelector('.wizard-back')?.addEventListener('click',()=>{
        wizardStep=Math.max(0,wizardStep-1);
        renderWizard();
      });
      controls.querySelector('.wizard-next')?.addEventListener('click',()=>{
        const result=wizardValidation(wizardStep);
        const currentError=section.querySelector('.wizard-error');
        currentError.classList.remove('show');
        currentError.textContent='';
        if(result!==true){
          if(typeof result==='string'){
            currentError.textContent=result;
            currentError.classList.add('show');
          }
          return;
        }
        if(wizardStep===wizardSections.length-1){
          form.requestSubmit();
          return;
        }
        wizardStep++;
        renderWizard();
      });
    }
  });

  wizardStepLabel.textContent='Step '+(wizardStep+1)+' of '+wizardSections.length;
  wizardStepTitle.textContent=wizardTitles[wizardStep]||'Your website';
  wizardProgressBar.style.width=(((wizardStep+1)/wizardSections.length)*100)+'%';
  if(!move)return;
  document.querySelector('.questionnaire-progress').scrollIntoView({behavior:'smooth',block:'start'});
  requestAnimationFrame(()=>wizardSections[wizardStep]?.querySelector('input:not([type="hidden"]),textarea,button')?.focus({preventScroll:true}));
}

renderWizard(false);

function formatPhone(value){
  const digits=String(value||'').replace(/\D/g,'').slice(0,10);
  if(!digits)return '';
  if(digits.length<4)return '('+digits;
  if(digits.length<7)return '('+digits.slice(0,3)+')'+digits.slice(3);
  return '('+digits.slice(0,3)+')'+digits.slice(3,6)+'-'+digits.slice(6);
}
const phoneInput=form.querySelector('input[name="phone"]');
phoneInput?.addEventListener('input',()=>{
  const start=phoneInput.selectionStart;
  phoneInput.value=formatPhone(phoneInput.value);
  try{phoneInput.setSelectionRange(phoneInput.value.length,phoneInput.value.length)}catch{}
});
phoneInput?.setAttribute('placeholder','(000)000-0000');
phoneInput?.setAttribute('inputmode','numeric');
phoneInput?.setAttribute('maxlength','13');

function labelFromSlug(value){
  return String(value||'').replace(/[-_]+/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
}
function updateServiceCards(){
  const cards=[...serviceList.querySelectorAll('.service-card')];
  cards.forEach((card,index)=>{
    card.querySelector('.label').textContent='Service '+(index+1)+' *';
    card.querySelector('.remove-service').hidden=cards.length===1;
  });
}
function addServiceCard(){
  const card=document.createElement('div');
  card.className='service-card';
  card.innerHTML='<label class="field"><span class="label">Service *</span><input name="service" required placeholder="Add another service"></label><button class="remove-service" type="button" aria-label="Remove service">×</button>';
  serviceList.appendChild(card);
  updateServiceCards();
  card.querySelector('input').focus();
}
addService.addEventListener('click',addServiceCard);
serviceList.addEventListener('click',event=>{
  const button=event.target.closest('.remove-service');
  if(!button)return;
  button.closest('.service-card')?.remove();
  updateServiceCards();
});

const BUSINESS_CATEGORIES=["acupuncture","agricultural-service","animal-feed-store","antique-store","apartments-housing","appliance-repair","architect","art-gallery","artist-studio","assisted-living","attorney-law","auction-house","auto-body","auto-dealer","auto-detailing","auto-glass","auto-parts-accessories","auto-repair","auto-salvage-junkyard","awning-canopy","bail-bonds","bakery-desserts","bar-pub","barber-salon","beauty","beer-distributor","boat-dealer","boat-marina","boat-repair","butcher-meat-market","cabin-rental","cabinet-countertop","cabinetry","cafe-boba","car-wash","carpentry-woodworking","catering-food-truck","cattle-poultry-farm","chimney-fireplace","chiropractic","cleaning","clothing-boutique","coffee-shop","coin-dealer","community-center","computer-repair","concrete-masonry","construction","consulting","convenience-store","counseling-mental-health","countertop-stone","dance-school","day-spa-med-spa","daycare-childcare","deck-fence-outdoor-structures","deck-patio","deli","demolition","dentist","dog-breeder","driving-school","drywall","electrical","employment-agency","engine-rebuilding","engraving-trophies","equipment-rental","estate-liquidation","event-venue","events","excavation","farm-ranch-agriculture","farm-stand-produce","feed-farm-supply","fence-contractor","financial-advisor","firewood-supplier","fitness","flooring","florist","food-bakery","funeral-home","furniture-store","garage-door","gas-station","general-repair-service","glass-mirror","glass-repair","glass-window-door","golf-cart-dealer","graphic-design","grocery-market","gutter-siding","gymnastics","handyman","hardware-building-supply","hearing-aid-audiology","hearing-health","heavy-equipment-sales-service","home-health-care","home-improvement-center","home-inspection","horse-boarding-stable","hvac","hydraulics","ice-cream-dessert","insulation","insurance","interior-design","irrigation-sprinkler","jewelry","junk-removal-hauling","land-surveyor","landscaping","laundry","liquor-store","locksmith","machine-shop","manufacturing-industrial","marina-marine","marine-hardware","martial-arts","massage-spa","medical-clinic","medical-doctor-specialist","medical-supply-equipment","metal-ironwork","mobile-home-supply","motorcycle-powersports","moving-company","musician-band","notary-document-services","office-space-rental","optometry","painting","park-recreation","parking-lot-truck-parking","parking-storage","party-rentals","paving-asphalt","pawn-shop","pest-control","pet-grooming","pet-store","pharmacy","photo-booth","photography-video","physical-therapy","plant-nursery-garden","plumbing","podiatry","pool-service","preschool-learning-center","pressure-washing","private-investigator","professional","propane-supplier","property-maintenance","property-management","property-services","real-estate","remodeling-renovation","restaurant","retail","roofing","rv-mobile-home-park","rv-repair","security-systems","septic-service","shopping-center","sign-printing","small-engine-repair","smoke-vape-tobacco","sod-lawn-supply","solar","speech-therapy","storage","surf-shop","tailor-alterations","tanning","tattoo-piercing","tax-accounting","taxidermy","thrift-store","tire-shop","title-escrow-company","towing","trailer-repair-dealer","transmission-shop","transportation-limo","tree-service","truck-dealer","truck-parking","truck-repair","trucking-freight","upholstery","utility-gas-company","vacation-rental","vehicle-inspection","veterinary","warehouse-logistics","waste-management","water-damage-restoration","water-well-pump","weight-loss-service","welding-fabrication","wellness-center","wholesale-distributor","window-tinting","yoga"];
const CATEGORY_GROUPS=[{"name":"Home & Trades","icon":"bi-house-gear","words":["appliance","awning","cabinet","carpentry","chimney","concrete","construction","countertop","deck","demolition","drywall","electrical","excavation","fence","firewood","flooring","garage","glass","gutter","handyman","hardware","home-improvement","home-inspection","hvac","insulation","interior-design","irrigation","junk-removal","land-surveyor","landscaping","locksmith","painting","paving","pest-control","plumbing","pool-service","pressure-washing","property-maintenance","remodeling","roofing","septic","sod","solar","tree-service","water-damage","water-well","welding"]},{"name":"Auto & Transportation","icon":"bi-car-front","words":["auto-","boat-","car-wash","engine-rebuilding","golf-cart","marine-","mobile-home","motorcycle","moving-company","rv-","tire-shop","towing","trailer-","transmission","transportation","truck-","trucking","vehicle-inspection"]},{"name":"Food & Hospitality","icon":"bi-cup-hot","words":["bakery","bar-pub","beer-distributor","butcher","cafe","catering","coffee-shop","convenience-store","deli","food-bakery","grocery","ice-cream","liquor-store","restaurant","vacation-rental","cabin-rental"]},{"name":"Health & Wellness","icon":"bi-heart-pulse","words":["acupuncture","assisted-living","chiropractic","counseling","day-spa","dentist","fitness","hearing","home-health","massage","medical-","optometry","pharmacy","physical-therapy","podiatry","speech-therapy","weight-loss","wellness","yoga"]},{"name":"Beauty & Personal Care","icon":"bi-scissors","words":["barber-salon","beauty","pet-grooming","tanning","tattoo-piercing"]},{"name":"Professional Services","icon":"bi-briefcase","words":["architect","attorney","bail-bonds","consulting","employment-agency","financial-advisor","insurance","notary","private-investigator","professional","tax-accounting","title-escrow"]},{"name":"Retail & Shopping","icon":"bi-bag","words":["antique-store","clothing-boutique","coin-dealer","furniture-store","jewelry","pawn-shop","pet-store","retail","shopping-center","smoke-vape","surf-shop","tailor","thrift-store"]},{"name":"Property & Real Estate","icon":"bi-buildings","words":["apartments","office-space","park-recreation","parking","property-management","property-services","real-estate","storage"]},{"name":"Events & Creative","icon":"bi-stars","words":["art-gallery","artist-studio","auction-house","dance-school","engraving","estate-liquidation","event-venue","events","florist","funeral-home","graphic-design","musician-band","party-rentals","photo-booth","photography-video","sign-printing"]},{"name":"Industrial & Logistics","icon":"bi-gear-wide-connected","words":["equipment-rental","heavy-equipment","hydraulics","machine-shop","manufacturing","metal-ironwork","propane","utility-gas","warehouse-logistics","waste-management","wholesale-distributor"]},{"name":"Education & Community","icon":"bi-mortarboard","words":["community-center","daycare","driving-school","gymnastics","martial-arts","preschool-learning-center"]},{"name":"Other","icon":"bi-grid","words":[]}];
const SEARCH_ALIASES={
  'barber-salon':['hair','hair salon','barbershop','barber','salon'],
  'hvac':['ac','air conditioning','heating'],
  'attorney-law':['lawyer','legal','law'],
  'landscaping':['yard','lawn','gardener'],
  'cleaning':['maid','house cleaning','janitorial'],
  'auto-repair':['mechanic','car repair','garage'],
  'real-estate':['realtor','homes','house'],
  'restaurant':['food','dining'],
  'dentist':['dental'],
  'plumbing':['plumber'],
  'electrical':['electrician']
};
function categoryGroup(slug){
  return CATEGORY_GROUPS.find(group=>group.words.some(word=>slug.includes(word)))?.name||'Other';
}
function groupedBusinessCategories(){
  const map=new Map(CATEGORY_GROUPS.map(group=>[group.name,[]]));
  BUSINESS_CATEGORIES.forEach(slug=>map.get(categoryGroup(slug)).push(slug));
  for(const list of map.values())list.sort((a,b)=>labelFromSlug(a).localeCompare(labelFromSlug(b)));
  return [...map.entries()].filter(([,list])=>list.length);
}
(function initCategoryPicker(){
  const toggle=document.getElementById('business-category-toggle');
  const overlay=document.getElementById('business-category-overlay');
  const closeButton=overlay?.querySelector('.category-picker-close');
  const search=document.getElementById('category-picker-search');
  const content=document.getElementById('category-picker-content');
  const subtitle=document.getElementById('category-picker-subtitle');
  const hidden=document.getElementById('business-category-value');
  const valueEl=toggle?.querySelector('.category-picker-value');
  if(!toggle||!overlay||!closeButton||!search||!content||!subtitle||!hidden||!valueEl)return;

  const grouped=groupedBusinessCategories();
  let activeGroup=null;
  const typeIcon='<i class="bi bi-building" aria-hidden="true"></i>';

  function optionButton(slug){
    return '<button class="category-type-option" type="button" data-category="'+slug+'">'+typeIcon+'<span>'+labelFromSlug(slug)+'</span></button>';
  }
  function renderIndustries(){
    activeGroup=null;
    subtitle.textContent='Browse by industry';
    content.innerHTML='<div class="category-section-title">Business industries</div><div class="category-industry-grid">'+
      grouped.map(([name,list])=>{
        const meta=CATEGORY_GROUPS.find(group=>group.name===name);
        return '<button class="category-industry-card" type="button" data-industry="'+name+'">'+
          '<span class="category-industry-icon"><i class="bi '+(meta?.icon||'bi-grid')+'" aria-hidden="true"></i></span>'+
          '<span class="category-industry-copy"><strong>'+name+'</strong><small>'+list.length+' business types</small></span>'+
          '<i class="bi bi-chevron-right" aria-hidden="true"></i></button>';
      }).join('')+'</div>';
    content.scrollTop=0;
  }
  function renderGroup(name){
    activeGroup=name;
    const entry=grouped.find(([groupName])=>groupName===name);
    if(!entry){renderIndustries();return}
    subtitle.textContent=name;
    content.innerHTML='<button class="category-back" type="button" data-category-back><i class="bi bi-arrow-left"></i> Back to industries</button>'+
      '<div class="category-section-title">'+name+'</div><div class="category-types-grid">'+entry[1].map(optionButton).join('')+'</div>';
    content.scrollTop=0;
  }
  function renderSearch(query){
    const q=query.trim().toLowerCase();
    if(!q){activeGroup?renderGroup(activeGroup):renderIndustries();return}
    activeGroup=null;
    subtitle.textContent='Search results';
    const matches=BUSINESS_CATEGORIES.filter(slug=>{
      const label=labelFromSlug(slug).toLowerCase();
      const aliases=(SEARCH_ALIASES[slug]||[]).join(' ').toLowerCase();
      return slug.includes(q)||label.includes(q)||aliases.includes(q);
    }).sort((a,b)=>labelFromSlug(a).localeCompare(labelFromSlug(b)));
    content.innerHTML=matches.length
      ? '<div class="category-section-title">'+matches.length+' result'+(matches.length===1?'':'s')+'</div><div class="category-types-grid">'+matches.map(optionButton).join('')+'</div>'
      : '<p class="category-picker-empty">No business types found. Try another search.</p>';
  }
  function openPicker(){
    if(overlay.parentElement!==document.body) document.body.appendChild(overlay);
    overlay.hidden=false;
    document.body.style.overflow='hidden';
    toggle.setAttribute('aria-expanded','true');
    search.value='';
    renderIndustries();
    requestAnimationFrame(()=>search.focus({preventScroll:true}));
  }
  function closePicker(){
    overlay.hidden=true;
    document.body.style.overflow='';
    toggle.setAttribute('aria-expanded','false');
  }
  toggle.addEventListener('click',openPicker);
  closeButton.addEventListener('click',closePicker);
  overlay.addEventListener('click',event=>{if(event.target===overlay)closePicker()});
  search.addEventListener('input',()=>renderSearch(search.value));
  content.addEventListener('click',event=>{
    const option=event.target.closest('[data-category]');
    if(option){
      hidden.value=option.dataset.category;
      valueEl.textContent=labelFromSlug(option.dataset.category);
      valueEl.classList.add('has-value');
      closePicker();
      toggle.focus();
      return;
    }
    const industry=event.target.closest('[data-industry]');
    if(industry){search.value='';renderGroup(industry.dataset.industry);return}
    if(event.target.closest('[data-category-back]')){search.value='';renderIndustries()}
  });
  overlay.addEventListener('keydown',event=>{
    if(event.key==='Escape'){event.preventDefault();closePicker();toggle.focus()}
  });
  renderIndustries();
})();

const COLOR_SHADES={
  red:['#FEF2F2','#FECACA','#F87171','#EF4444','#B91C1C','#7F1D1D'],
  orange:['#FFF7ED','#FED7AA','#FB923C','#F97316','#C2410C','#7C2D12'],
  yellow:['#FEFCE8','#FEF08A','#FACC15','#EAB308','#A16207','#713F12'],
  green:['#F0FDF4','#BBF7D0','#4ADE80','#22C55E','#15803D','#14532D'],
  blue:['#EFF6FF','#BFDBFE','#60A5FA','#3B82F6','#1D4ED8','#1E3A8A'],
  teal:['#F0FDFA','#99F6E4','#2DD4BF','#14B8A6','#0F766E','#134E4A'],
  white:['#FFFFFF','#F8FAFC','#F1F5F9','#E2E8F0','#CBD5E1','#94A3B8'],
  beige:['#FFFDF8','#F5EBDD','#E8DCC8','#D6C3A5','#B89E78','#8A6F4D'],
  pink:['#FDF2F8','#FBCFE8','#F472B6','#EC4899','#BE185D','#831843'],
  purple:['#FAF5FF','#E9D5FF','#A78BFA','#8B5CF6','#6D28D9','#4C1D95'],
  brown:['#FAF3EC','#E7C9A9','#C28A5B','#92400E','#78350F','#451A03'],
  black:['#F3F4F6','#D1D5DB','#6B7280','#374151','#1F2937','#030712']
};
const SHADE_LABELS=['Lightest','Lighter','Light','Medium','Dark','Darkest'];

document.querySelectorAll('[data-color-picker]').forEach(picker=>{
  const key=picker.dataset.colorPicker;
  const baseStage=picker.querySelector('[data-stage="base"]');
  const shadesStage=picker.querySelector('[data-stage="shades"]');
  const shadeGrid=picker.querySelector('.shade-grid');
  const shadeName=picker.querySelector('.shade-name');
  const hidden=form.querySelector('[name="'+key+'Color"]');

  picker.querySelectorAll('[data-base-color]').forEach(button=>{
    button.addEventListener('click',()=>{
      const colorName=button.dataset.baseColor;
      const shades=COLOR_SHADES[colorName];
      shadeName.textContent=colorName+' shades';
      shadeGrid.innerHTML=shades.map((hex,index)=>{
        const light=(colorName==='white'||colorName==='beige'||index<2)?' light':'';
        return '<button class="shade-option" type="button" data-shade="'+hex+'"><span class="color-swatch'+light+'" style="background:'+hex+'"></span><span>'+SHADE_LABELS[index]+'</span></button>';
      }).join('');
      baseStage.hidden=true;
      shadesStage.hidden=false;
    });
  });

  shadeGrid.addEventListener('click',event=>{
    const option=event.target.closest('[data-shade]');
    if(!option)return;
    shadeGrid.querySelectorAll('.color-swatch').forEach(swatch=>swatch.classList.remove('selected'));
    option.querySelector('.color-swatch')?.classList.add('selected');
    hidden.value=option.dataset.shade;
  });

  picker.querySelector('.color-back').addEventListener('click',()=>{
    shadesStage.hidden=true;
    baseStage.hidden=false;
    hidden.value='';
  });
});

const avoidGroup=document.querySelector('[data-avoid-group]');
avoidGroup?.addEventListener('click',event=>{
  const swatch=event.target.closest('.color-swatch');
  if(!swatch)return;
  swatch.classList.toggle('selected');
  form.querySelector('[name="avoidColors"]').value=[...avoidGroup.querySelectorAll('.color-swatch.selected')].map(btn=>btn.dataset.color).join(', ');
});


const previewQuery=new URLSearchParams(window.location.search);
const originatingSiteKey=String(previewQuery.get('sitekey')||'').trim();
const originatingBusiness=String(previewQuery.get('business')||'').trim();
const originatingTemplate=String(previewQuery.get('template')||'').trim();
if(originatingSiteKey){
  let hiddenSiteKey=form.querySelector('input[name="previewSiteKey"]');
  if(!hiddenSiteKey){
    hiddenSiteKey=document.createElement('input');
    hiddenSiteKey.type='hidden';
    hiddenSiteKey.name='previewSiteKey';
    form.appendChild(hiddenSiteKey);
  }
  hiddenSiteKey.value=originatingSiteKey;
  const businessInput=form.querySelector('input[name="businessName"]');
  if(businessInput && !businessInput.value && originatingBusiness) businessInput.value=originatingBusiness;
  const categoryInput=document.getElementById('business-category-value');
  const categoryValueEl=document.querySelector('#business-category-toggle .category-picker-value');
  if(categoryInput && !categoryInput.value && originatingTemplate){
    categoryInput.value=originatingTemplate;
    if(categoryValueEl){
      categoryValueEl.textContent=labelFromSlug(originatingTemplate);
      categoryValueEl.classList.add('has-value');
    }
  }

  const overlay=document.createElement('div');
  overlay.className='preview-request-context';
  overlay.innerHTML='<div class="preview-request-backdrop"></div><section class="preview-request-dialog" role="dialog" aria-modal="true" aria-labelledby="preview-request-title"><p class="preview-request-kicker">STEADY HANDS · FROM YOUR PREVIEW</p><h2 id="preview-request-title">Let’s make this site yours.</h2><p>Your preview code has been carried over. It will be included with your website request so our team knows which preview you started from.</p><div class="preview-request-key"><span>Preview site key</span><code></code></div><button class="preview-request-continue" type="button">Continue to questionnaire</button></section>';
  overlay.querySelector('.preview-request-key code').textContent=originatingSiteKey;
  const style=document.createElement('style');
  style.textContent='.preview-request-context{position:fixed;inset:0;z-index:1000000;display:grid;place-items:center;padding:20px}.preview-request-backdrop{position:absolute;inset:0;background:rgba(4,19,39,.78);backdrop-filter:blur(7px)}.preview-request-dialog{position:relative;width:min(520px,100%);padding:32px;background:#fff;border:1px solid rgba(255,255,255,.7);border-radius:22px;box-shadow:0 30px 90px rgba(0,0,0,.36);color:#173348}.preview-request-kicker{font-size:11px;font-weight:900;letter-spacing:.15em;color:#99702e}.preview-request-dialog h2{font-size:clamp(26px,5vw,38px);line-height:1.08;letter-spacing:-.04em;margin:12px 0}.preview-request-dialog>p:not(.preview-request-kicker){color:#5c6c77;line-height:1.6}.preview-request-key{margin:20px 0;padding:13px 15px;border-radius:10px;background:#f1f5f8;border:1px solid #dce5ea}.preview-request-key span{display:block;font-size:11px;color:#617382;margin-bottom:5px}.preview-request-key code{font-size:15px;font-weight:900;color:#102b4c;overflow-wrap:anywhere}.preview-request-continue{width:100%;min-height:48px;border:0;border-radius:999px;background:linear-gradient(135deg,#163968,#102a56);color:#fff;font:inherit;font-weight:850;cursor:pointer;margin-top:8px}body.preview-request-open{overflow:hidden}';
  document.head.appendChild(style);
  document.body.appendChild(overlay);
  document.body.classList.add('preview-request-open');
  overlay.querySelector('.preview-request-continue').addEventListener('click',()=>{
    overlay.remove();
    style.remove();
    document.body.classList.remove('preview-request-open');
    document.getElementById('website-questionnaire')?.scrollIntoView({behavior:'smooth',block:'start'});
  });
}

async function submitWebsiteRequest(record){
  if(!config.supabaseUrl||!config.supabaseAnonKey) throw new Error('Request service is not configured.');
  const response=await fetch(config.supabaseUrl+'/rest/v1/website_requests',{
    method:'POST',
    headers:{
      apikey:config.supabaseAnonKey,
      Authorization:'Bearer '+config.supabaseAnonKey,
      'Content-Type':'application/json',
      Prefer:'return=minimal'
    },
    body:JSON.stringify({
      company_name:record.businessName,
      site_key:record.siteKey||null,
      business_category:record.categoryLabel,
      business_category_key:record.category,
      contact_name:record.contactName,
      email:record.email,
      phone:record.phone,
      address_or_service_area:record.address||null,
      website_url:record.website||null,
      instagram_url:record.instagram||null,
      facebook_url:record.facebook||null,
      tiktok_url:record.tiktok||null,
      yelp_or_google_url:record.yelp||null,
      services:record.services,
      color_preferences:record.colorPreferences,
      specifications_notes:[record.notes, record.siteKey ? 'Preview site key: '+record.siteKey : ''].filter(Boolean).join('\n')||null,
      source:record.siteKey ? 'steadyhandsop.com-preview-unlock' : 'steadyhandsop.com'
    })
  });
  if(!response.ok){
    let detail='';
    try{detail=(await response.json())?.message||''}catch{}
    throw new Error(detail||'Could not submit your website request.');
  }
}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  message.textContent='';
  const data=new FormData(form);
  const services=[...form.querySelectorAll('input[name="service"]')].map(input=>input.value.trim()).filter(Boolean);
  if(!services.length){message.textContent='Add at least one service.';return}
  const category=String(data.get('category')||'').trim();
  if(!category){
    message.textContent='Choose a business category.';
    document.getElementById('business-category-toggle')?.focus();
    return;
  }
  const primaryColor=String(data.get('primaryColor')||'').trim();
  if(!primaryColor){
    message.textContent='Choose a primary color and shade.';
    document.querySelector('[data-color-picker="primary"]')?.scrollIntoView({behavior:'smooth',block:'center'});
    return;
  }
  const phone=formatPhone(data.get('phone'));
  if(phone.replace(/\D/g,'').length!==10){
    message.textContent='Enter a 10-digit phone number.';
    phoneInput?.focus();
    return;
  }
  const record={
    mode:'questionnaire',
    businessName:String(data.get('businessName')||'').trim(),
    category,
    categoryLabel:labelFromSlug(category),
    contactName:String(data.get('contactName')||'').trim(),
    email:String(data.get('email')||'').trim(),
    public_email:String(data.get('email')||'').trim(),
    phone,
    public_phone:phone,
    address:String(data.get('address')||'').trim(),
    website:String(data.get('website')||'').trim(),
    instagram:String(data.get('instagram')||'').trim(),
    facebook:String(data.get('facebook')||'').trim(),
    tiktok:String(data.get('tiktok')||'').trim(),
    yelp:String(data.get('yelp')||'').trim(),
    services,
    colorPreferences:{
      primary:primaryColor,
      secondary:String(data.get('secondaryColor')||'').trim(),
      accent:String(data.get('accentColor')||'').trim(),
      avoid:String(data.get('avoidColors')||'').trim()
    },
    notes:String(data.get('notes')||'').trim(),
    siteKey:originatingSiteKey
  };
  if(preferredPlan) record.notes=('Requested hosting plan: '+preferredPlan+'\n'+(record.notes||'')).trim();
  submitButton.disabled=true;
  submitButton.textContent='Submitting…';
  message.textContent='Submitting your website request…';
  if(form.dataset.sending)return;form.dataset.sending='1';
  try{
    await submitWebsiteRequest(record);
    draftComplete=true;
    try { sessionStorage.removeItem(draftKey); } catch {}
    document.getElementById('draft-info').hidden=true;
    message.textContent='Your website request was submitted successfully. We’ll review it and contact you soon.';
    submitButton.textContent='Request Submitted ✓';
    form.querySelectorAll('input,textarea,button').forEach(el=>{
      if(el!==submitButton) el.disabled=true;
    });
    const finalSection=wizardSections[wizardSections.length-1];
    finalSection.innerHTML='<div class="wizard-complete"><div class="wizard-complete-icon"><i class="bi bi-check-lg"></i></div><h2>Your request is in!</h2><p>Thanks for sending everything over. Your website request is now with our team.</p><div class="wizard-next-steps"><div class="wizard-next-step"><i class="bi bi-search"></i><strong>We review it</strong><span>We’ll look over your business details, services, colors, and notes.</span></div><div class="wizard-next-step"><i class="bi bi-chat-dots"></i><strong>We reach out</strong><span>We’ll contact you if we need anything else before getting started.</span></div><div class="wizard-next-step"><i class="bi bi-laptop"></i><strong>We start building</strong><span>Your request gives us the direction we need to begin your website.</span></div></div><a class="wizard-home-link" href="index.html">Back to Home <i class="bi bi-arrow-right"></i></a></div>';
    wizardStepLabel.textContent='Complete';
    wizardStepTitle.textContent='Request submitted';
    wizardProgressBar.style.width='100%';
    finalSection.scrollIntoView({behavior:'smooth',block:'center'});
    window.lucide?.createIcons?.();
  }catch(error){
    delete form.dataset.sending;
    console.error(error);
    message.textContent=error?.message||'We could not submit your request. Please try again.';
    submitButton.disabled=false;
    submitButton.textContent='Submit Website Request →';
  }
});
updateServiceCards();

// Keep the questionnaire in this tab only. Never copy another preview's answers.
const preferredPlan=['standard','business'].includes(previewQuery.get('plan'))?previewQuery.get('plan'):'';
if(preferredPlan)document.getElementById('plan-note').textContent='Selected plan: '+(preferredPlan==='standard'?'Standard ($20/month)':'Business ($30/month)');
const draftKey='sh.website-draft.v1.'+JSON.stringify([originatingSiteKey,originatingBusiness,originatingTemplate,preferredPlan]);
let draftComplete=false;
const draftStatus=document.getElementById('draft-status');
function saveDraft(){
 if(draftComplete)return;
 const data=[...new FormData(form)].filter(([k,v])=>k!=='previewSiteKey'&&typeof v==='string');
 try{sessionStorage.setItem(draftKey,JSON.stringify({data,step:wizardStep}));draftStatus.textContent='Draft saved in this tab.'}
 catch{draftStatus.textContent='Your browser couldn’t save this draft.'}
}
try{
 const saved=JSON.parse(sessionStorage.getItem(draftKey));
 if(Array.isArray(saved?.data)){
   const d=new URLSearchParams(saved.data);
   const services=d.getAll('service');
   for(let i=1;i<services.length;i++)addServiceCard();
   form.querySelectorAll('[name]').forEach(el=>{
     if(el.name!=='previewSiteKey'&&el.name!=='service'&&d.has(el.name))el.value=d.get(el.name);
   });
   serviceList.querySelectorAll('input').forEach((input,i)=>input.value=services[i]||'');
   if(d.get('category')){
     const label=document.querySelector('#business-category-toggle .category-picker-value');
     label.textContent=labelFromSlug(d.get('category'));label.classList.add('has-value');
   }
   for(const picker of form.querySelectorAll('[data-color-picker]')){
     const value=d.get(picker.dataset.colorPicker+'Color');
     const base=Object.keys(COLOR_SHADES).find(k=>COLOR_SHADES[k].includes(value));
     if(base){
       picker.querySelector('[data-base-color="'+base+'"]')?.click();
       picker.querySelector('[data-shade="'+value+'"]')?.click();
     }
   }
   const avoid=(d.get('avoidColors')||'').split(', ');
   form.querySelectorAll('[data-avoid-group] [data-color]').forEach(b=>b.classList.toggle('selected',avoid.includes(b.dataset.color)));
   wizardStep=Number.isInteger(saved.step)&&wizardSections[saved.step]?saved.step:0;
   renderWizard(false);draftStatus.textContent='Draft restored in this tab.';
 }
}catch{draftStatus.textContent='Draft unavailable. You can still complete the form.'}
form.addEventListener('input',saveDraft);
document.addEventListener('click',e=>{if(e.target.closest('#website-questionnaire button,[data-category]'))saveDraft()});
document.getElementById('clear-draft').onclick=()=>{
 if(!confirm('Clear your answers and start over?'))return;
 draftComplete=true;try{sessionStorage.removeItem(draftKey)}catch{}
 location.reload();
};

})();
