(() => {
  'use strict';
  const catalog = window.STEADY_STOREFRONT || [];
  const root = document.querySelector('.sh-shop');
  if (!root || !catalog.length) return;
  const $ = s => root.querySelector(s);
  const escape = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
  const lookup = id => catalog.find(p => p.id === id);
  const categories = ['All','Websites & Hosting','Business Setup','Domains & Email','Marketing & Print','Marketing & Growth','Business Operations','Nonprofit Services','Digital Templates','Bundles & Packages'];
  const cartKey = 'steadyhands.storefront.pending-resources.v1';
  const savedKey = 'steadyhands.storefront.saved.v1';
  const serviceKey = 'steady-hands-selected-services-v1';
  const read = key => {try {const data=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(data)?[...new Set(data.filter(v=>typeof v==='string'))]:[]} catch {return []}};
  const write = (key,value) => {try {localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}};
  let cart = read(cartKey).filter(id=>lookup(id)?.digital);
  let saved = read(savedKey).filter(id=>lookup(id));
  let activeCategory = 'All', savedOnly = false, toastTimer;
  const dlg = $('#shop-dialog'), grid = $('#shop-grid');
  const iconNames = {collection:'layer-group',telephone:'phone',envelope:'envelope',globe:'globe','cloud-check':'cloud-arrow-up',search:'magnifying-glass','geo-alt-fill':'location-dot','box-seam':'box',heart:'heart','heart-fill':'heart',gift:'gift',cart3:'cart-shopping','arrow-right':'arrow-right'};
  const icon = (name) => name==='heart'||name==='heart-fill'?'<span class="sh-heart-glyph" aria-hidden="true">'+(name==='heart-fill'?'♥':'♡')+'</span>':'<i class="fa-solid fa-'+(iconNames[name]||'circle-info')+'" aria-hidden="true"></i>';
  const included = p => p?.includes?.length?p.includes:[p?.id];
  const priority = ['new-business:Website Development','hosting-standard','new-business:Premium business cards','invoice','new-business:State entity filing assistance (LLC / Corp)','starter-bundle','new-business:Custom business domain registration','html-signature'];
  const labelPrice = p => p.price_cents == null ? 'Request a quote' : money(p.price_cents)+(p.billing_period==='month'?'/mo':p.billing_period==='year'?'/yr':'');
  const priceNote = p => [p.price_scope, p.billing_period==='month'?'Monthly billing':p.billing_period==='year'?'Annual billing':p.digital?'One-time purchase':'One-time service'].filter(Boolean).join(' · ');
  const lines = (n=3) => '<div class="art-lines">'+Array.from({length:n},()=>'<span></span>').join('')+'</div>';
  const bars = (labels,values) => '<div class="art-bars">'+labels.map((label,i)=>'<div><span style="--bar:'+values[i]+'%"></span><small>'+escape(label)+'</small></div>').join('')+'</div>';
  const table = (columns,rows=4) => '<div class="art-table" style="--cols:'+columns.length+'">'+columns.map(c=>'<b>'+escape(c)+'</b>').join('')+Array.from({length:rows*columns.length},(_,i)=>'<span>'+(i%columns.length===columns.length-1?'—':'')+'</span>').join('')+'</div>';
  const brand = '<span class="art-brand">SH</span>';
  const paper = (title,body,extra='') => '<div class="art-paper '+extra+'"><div class="art-paper-head"><span>YOUR<br>BUSINESS</span><strong>'+escape(title)+'</strong></div>'+body+'</div>';
  const browser = (title,body,extra='') => '<div class="art-browser '+extra+'"><div class="art-browser-bar"><i></i><i></i><i></i><span>yourbusiness.com</span></div><div class="art-browser-inner"><div class="art-site-top">'+brand+'<span></span><span></span><span></span></div><strong class="art-site-title">'+escape(title)+'</strong>'+body+'</div></div>';
  const website = (title,subtitle='Discover our services') => browser(title,'<div class="art-site-hero"><div>'+lines(2)+'<b>'+escape(subtitle)+'</b></div><div class="art-site-graphic"><i></i><i></i><i></i></div></div><div class="art-site-cards"><i></i><i></i><i></i></div>');
  const qr = () => '<div class="art-qr" aria-hidden="true">'+Array.from({length:81},(_,i)=>'<i class="'+((i*7+i%5*3+Math.floor(i/9))%11<5?'dark':'')+'"></i>').join('')+'</div>';
  const businessCard = text => '<div class="art-card-stack"><div class="art-back-card">'+brand+'<b>YOUR BUSINESS</b></div><div class="art-contact-card">'+brand+'<div><strong>'+escape(text)+'</strong><small>YOUR BUSINESS</small><em>hello@business.com</em><em>www.yourbusiness.com</em></div></div></div>';
  const calendar = (title,details) => paper(title,'<div class="art-calendar">'+['M','T','W','T','F','S','S'].map(x=>'<b>'+x+'</b>').join('')+Array.from({length:21},(_,i)=>'<span class="'+(i===10?'marked':'')+'">'+(i+1)+'</span>').join('')+'</div><div class="art-pill">'+escape(details)+'</div>','art-calendar-paper');
  const checked = labels => '<div class="art-checklist">'+labels.map(x=>'<span><i>✓</i>'+escape(x)+'</span>').join('')+'</div>';
  const priceMenu = (title) => paper(title,'<div class="art-menu">'+['Service One','Service Two','Service Three','Service Four'].map(x=>'<span>'+x+'<b>$ —</b></span>').join('')+'</div>');
  const sheet = (p,cols) => '<div class="art-sheet"><strong>'+escape(p.label)+'</strong>'+table(cols,5)+'</div>';
  function preview(p) {
    let html='',k=p.art;
    if(p.type==='Digital bundle'){
      const kind=p.id==='documents-bundle'?'documents':p.id==='branding-bundle'?'branding':'starter';
      const sampleIds=kind==='documents'?['invoice','estimate','receipt']:kind==='branding'?['letterhead','html-signature','business-card']:['invoice','price-list','business-card'];
      const samples=sampleIds.map((id,i)=>'<div class="art-bundle-sample sample-'+i+'">'+preview(lookup(id))+'</div>').join('');
      html='<div class="art-bundle-pack art-bundle-'+kind+'"><div class="art-bundle-fan">'+samples+'</div><div class="art-bundle-cover"><div class="art-bundle-cover-top">'+brand+'<small>STEADY HANDS</small></div><strong>'+escape(p.label)+'</strong><span class="art-bundle-count">'+icon('collection')+' '+p.includes.length+' templates</span></div></div>';
    }
    else if(['invoice','estimate','receipt'].includes(k)) html=paper(p.label,'<div class="art-meta"><span>Bill to:</span><span>No. 001</span></div>'+lines(2)+table(['Item','Qty','Amount'],3)+'<div class="art-total">TOTAL <b>$ —</b></div>');
    else if(['expense','timesheet','mileage','inventory','job-cost','ledger'].includes(k)) html=sheet(p,({expense:['Date','Details','Cost','Total'],timesheet:['Date','Name','Hours','Total'],mileage:['Date','Trip','Miles','Total'],inventory:['Item','SKU','Stock','Qty'], 'job-cost':['Task','Labor','Cost','Total'],ledger:['Date','Account','Debit','Credit']})[k]);
    else if(k==='business-card') html=businessCard('Your Name');
    else if(k==='digital-card') html='<div class="art-digital-profile">'+brand+'<strong>Your Name</strong><small>YOUR BUSINESS</small><div>'+icon('telephone')+icon('envelope')+icon('globe')+'</div><span>Save contact</span></div>';
    else if(k==='signature'||k==='html-signature') html='<div class="art-signature"><div class="art-signature-label">'+escape(k==='html-signature'?'INTERACTIVE EMAIL SIGNATURE':'EMAIL SIGNATURE')+'</div>'+lines(2)+'<div class="art-signature-inner">'+brand+'<div><strong>Your Name</strong><small>YOUR BUSINESS</small><em>hello@business.com</em>'+(k==='html-signature'?'<div class="art-signature-links">'+icon('telephone')+icon('envelope')+icon('globe')+'</div>':'<em>www.yourbusiness.com</em>')+'</div></div></div>';
    else if(k==='letterhead') html=paper('LETTERHEAD',lines(2)+'<div class="art-letter-text">'+lines(5)+'</div><div class="art-footer-line">YOUR BUSINESS · CONTACT</div>');
    else if(['intake','volunteer','registration','ein','license'].includes(k)) html=paper(p.label,checked(k==='volunteer'?['Name & contact','Availability','Interests']:k==='intake'?['Client details','Service required','Signature']:['Business information','Required documents','Review & submit'])+lines(2));
    else if(['website','nonprofit-web','sponsor'].includes(k)) html=website(k==='nonprofit-web'?'Make a difference':k==='sponsor'?'Sponsor a need':'Your website',k==='website'?'Explore our services':'Support our mission');
    else if(k==='redesign') html='<div class="art-redesign">'+browser('Before',lines(3),'art-before')+website('New website')+'</div>';
    else if(k==='mobile') html='<div class="art-device-pair">'+website('Your website')+'<div class="art-phone"><b>YOUR SITE</b>'+lines(2)+'<div class="art-site-graphic"><i></i><i></i><i></i></div>'+lines(2)+'<span></span></div></div>';
    else if(k.startsWith('hosting')) html='<div class="art-hosting"><div class="art-host-label">'+icon('cloud-check')+'<strong>'+escape(p.label)+'</strong></div>'+[1,2,3].map(x=>'<div class="art-server"><span></span><span></span><i></i><b></b></div>').join('')+'<div class="art-pill">Managed website hosting</div></div>';
    else if(k==='domain') html=browser('Find your domain','<div class="art-search-bar">yourbusiness.com <b>✓</b></div><div class="art-checklist"><span>.com</span><span>.net</span><span>.org</span></div>');
    else if(['mail','migration','newsletter','email-responses','workspace'].includes(k)) html=browser(k==='migration'?'Email migration':k==='workspace'?'Business workspace':k==='newsletter'?'Monthly newsletter':k==='email-responses'?'Email response templates':'Business email','<div class="art-email"><div><b>Inbox</b><span>Sent</span><span>Drafts</span></div><section><strong>'+escape(k==='migration'?'Old inbox → New inbox':'hello@yourbusiness.com')+'</strong>'+lines(3)+'<div class="art-pill">'+escape(k==='newsletter'?'Read more':k==='migration'?'Ready to move':'Compose')+'</div></section></div>');
    else if(['calendar','booking','appointment','hours','closure','invitation'].includes(k)){
      if(k==='hours'||k==='closure') html=paper(p.label,'<div class="art-sign-head">'+escape(k==='hours'?'OPEN':'NOTICE')+'</div><div class="art-menu"><span>Monday — Friday <b>'+escape(k==='hours'?'9–5':'Closed')+'</b></span><span>Saturday <b>'+escape(k==='hours'?'10–2':'Closed')+'</b></span></div><div class="art-footer-line">THANK YOU</div>');
      else if(k==='invitation') html='<div class="art-invite"><span>YOU’RE INVITED</span><strong>Special Event</strong><i></i><small>DATE · TIME · LOCATION</small></div>';
      else html=calendar(p.label,k==='appointment'?'Your appointment':'Available time slots');
    }
    else if(['qr','qr-donation','review-card'].includes(k)) html='<div class="art-qr-card"><b>'+escape(k==='review-card'?'Leave us a review':k==='qr-donation'?'Make a donation':'Scan to connect')+'</b>'+qr()+'<span>'+escape(k==='review-card'?'★★★★★':'YOUR BUSINESS')+'</span></div>';
    else if(['profile','search','ad-grants'].includes(k)) html=browser(k==='profile'?'Your Business Profile':k==='ad-grants'?'Nonprofit advertising':'Local search','<div class="art-search-bar">business near me '+icon('search')+'</div><div class="art-search-result"><div class="art-map">'+icon('geo-alt-fill')+'</div><div><strong>Your Business</strong><span class="art-stars">★★★★★</span>'+lines(3)+'</div></div>');
    else if(['flyer','direct-mail','banner','sign','coupon','thank-you'].includes(k)) html='<div class="art-poster '+(k==='banner'?'art-wide':'')+'"><span>YOUR BUSINESS</span><strong>'+escape(k==='coupon'?'SPECIAL OFFER':k==='thank-you'?'THANK YOU':k==='banner'?'YOUR EVENT':k==='sign'?'YOUR BUSINESS':k==='flyer'?'GRAND OPENING':'YOUR NEXT OFFER')+'</strong><i></i><div>'+escape(k==='coupon'?'SAVE TODAY':k==='thank-you'?'We appreciate you':p.label)+'</div><small>YOURBUSINESS.COM</small></div>';
    else if(k==='brochure') html='<div class="art-brochure">'+['OUR SERVICES','YOUR BUSINESS','CONTACT US'].map(x=>'<div><b>'+x+'</b><i></i>'+lines(3)+'</div>').join('')+'</div>';
    else if(k==='stickers') html='<div class="art-stickers">'+Array.from({length:6},(_,i)=>'<span class="sticker-'+i+'">'+(i%2?'YOUR<br>BRAND':'SH')+'</span>').join('')+'</div>';
    else if(k==='loyalty') html='<div class="art-loyalty"><strong>YOUR LOYALTY CARD</strong><small>Collect 10 stamps</small><div>'+Array.from({length:10},(_,i)=>'<i class="'+(i<4?'filled':'')+'">'+(i<4?'✓':i+1)+'</i>').join('')+'</div><span>THANK YOU FOR YOUR BUSINESS</span></div>';
    else if(k==='price-list') html=priceMenu(p.label);
    else if(k==='crm') html=browser('Your lead pipeline','<div class="art-kanban">'+['New','Contacted','Won'].map(x=>'<div><b>'+x+'</b><i></i><i></i><i></i></div>').join('')+'</div>');
    else if(k==='donation') html=browser('Support our mission','<div class="art-donate"><b>Donate today</b><div><span>$10</span><span>$25</span><span>$50</span></div><strong>Monthly giving</strong></div>');
    else if(['wishlist','registry'].includes(k)) html=browser(k==='wishlist'?'Charity wish list':'Charity registry','<div class="art-wishlist">'+['box-seam','heart','gift'].map(x=>'<div>'+icon(x)+'<span></span><b>Needed</b></div>').join('')+'</div>');
    else if(k==='design') html=browser('Design workspace','<div class="art-design"><div><i></i><i></i><i></i></div><section><strong>YOUR CAMPAIGN</strong><span></span><small>DESIGN PREVIEW</small></section></div>');
    else if(k==='impact') html=paper('COMMUNITY IMPACT',bars(['Q1','Q2','Q3','Q4'],[38,62,76,94])+lines(2)+'<div class="art-pill">Annual impact overview</div>');
    else if(k==='deck') html='<div class="art-deck"><div></div><div><small>YOUR ORGANIZATION</small><strong>Make an impact<br>together.</strong><span>SPONSORSHIP PROPOSAL</span></div></div>';
    else html=paper(p.label,lines(3)+table(['Details','Value'],3));
    return '<div class="sh-shop-preview art-kind-'+escape(k)+'" aria-hidden="true">'+html+'</div>';
  }
  const actionFor = p => p.digital ? (cart.includes(p.id)?'View Cart':'Add to Cart') : p.type==='Subscription'?'View Plans':p.type==='Printed product'?'Customize':'View Service';
  function card(p) {
    return '<article class="sh-shop-card"><button class="sh-shop-preview-button" data-shop-action="details" data-id="'+escape(p.id)+'" aria-label="Preview '+escape(p.name)+'">'+preview(p)+'</button><button class="sh-shop-heart'+(saved.includes(p.id)?' is-saved':'')+'" type="button" data-shop-action="favorite" data-id="'+escape(p.id)+'" aria-pressed="'+saved.includes(p.id)+'" aria-label="'+(saved.includes(p.id)?'Remove from saved: ':'Save ')+escape(p.name)+'">'+icon(saved.includes(p.id)?'heart-fill':'heart')+'</button><div class="sh-shop-card-body"><div class="sh-shop-card-tag">'+escape(p.subcategory||p.category)+'</div><button class="sh-shop-card-name" type="button" data-shop-action="details" data-id="'+escape(p.id)+'">'+escape(p.name)+'</button><p>'+escape(p.description)+'</p><div class="sh-shop-price"><strong>'+escape(labelPrice(p))+'</strong><small>'+escape(priceNote(p))+'</small></div><button class="'+(p.digital&&cart.includes(p.id)?'sh-shop-secondary':'sh-shop-primary')+'" type="button" data-shop-action="'+(p.digital?(cart.includes(p.id)?'cart':'add'):'details')+'" data-id="'+escape(p.id)+'">'+(p.digital&&!cart.includes(p.id)?icon('cart3'):'')+escape(actionFor(p))+'</button></div></article>';
  }
  function renderCategories() {
    $('#shop-categories').innerHTML = categories.map(c=>'<button type="button" data-shop-action="category" data-category="'+escape(c)+'" aria-pressed="'+(c===activeCategory)+'" class="'+(c===activeCategory?'active':'')+'">'+escape(c)+'</button>').join('');
  }
  const featured=root.classList.contains('sh-feature');
  const params=new URLSearchParams(location.search);
  const page=params.get('page')==='home'?'shop':params.get('page')||'shop';
  const isUtility=['custom','track'].includes(page);
  const categoryUrl=name=>'products-services.html?page=shop&category='+encodeURIComponent(name);
  function renderHome(){
    const sections=[['#shop-feature-grid',['invoice',priority[2],priority[0],'starter-bundle'].map(lookup).filter(Boolean)],
      ['#shop-digital-grid',catalog.filter(p=>p.type==='Digital template').slice(0,4)],
      ['#shop-bundle-grid',catalog.filter(p=>p.type==='Digital bundle')]];
    for(const [id,items] of sections)$(id).innerHTML=items.map(card).join('');
    if(!$('#shop-home-categories').children.length){
      const groups=[['Websites & Hosting','website'],['Business Setup','registration'],['Marketing & Print','business-card'],['Business Operations','calendar'],['Digital Templates','invoice'],['Bundles & Packages','bundle']];
      $('#shop-home-categories').innerHTML=groups.map(([name,kind])=>{
        const p=catalog.find(x=>x.art===kind&&x.category===name)||catalog.find(x=>x.art===kind);
        return '<a href="'+categoryUrl(name)+'">'+preview(p)+'<strong>'+escape(name)+'</strong></a>';
      }).join('');
    }
  }
  function updatePageTitle(title,subtitle=''){
    $('#shop-title').textContent=title;
    $('#shop-subtitle').textContent=subtitle;
    $('#shop-subtitle').hidden=!subtitle;
    document.title=title+' | Steady Hands Operations';
  }
  function updateShopNav(){
    const nav=document.querySelector('.sh-shop-nav');
    if(!nav)return;
    for(const link of nav.querySelectorAll('a')){
      const target=new URL(link.href), route=target.pathname.endsWith('/index.html')?'main-home':target.searchParams.get('page')||'shop';
      const category=target.searchParams.get('category')||'All';
      const active=(page==='shop'||page==='saved')?route==='shop'&&!savedOnly&&category===activeCategory:route===page;
      if(active)link.setAttribute('aria-current','page');else link.removeAttribute('aria-current');
    }
  }

  const showCategories=document.getElementById('sh-categories');
  if(showCategories){
    const groups=[['Websites & Hosting','website'],['Business Setup','registration'],['Marketing & Print','business-card'],['Business Operations','calendar'],['Digital Templates','invoice'],['Nonprofit Services','donation']];
    showCategories.innerHTML=groups.map(([name,kind])=>{
      const p=catalog.find(x=>x.art===kind);
      return '<a href="products-services.html?category='+encodeURIComponent(name)+'">'+preview(p)+'<strong>'+escape(name)+'</strong></a>';
    }).join('');
  }
  function render() {
    window.dispatchEvent(new Event('sh-cart-change'));
    if(featured){
      grid.innerHTML=[priority[0],priority[2],'invoice','starter-bundle'].map(lookup).filter(Boolean).map(card).join('');
      return;
    }
    root.querySelectorAll('[data-shop-count]').forEach(e=>e.textContent=cart.length);
    updateShopNav();
    if(isUtility)return;
    const query=$('#shop-search').value.trim().toLowerCase(),type=$('#shop-type').value,audience=$('#shop-audience').value,range=$('#shop-price').value,sort=$('#shop-sort').value;
    const showOverview=page==='shop'&&!savedOnly&&activeCategory==='All'&&!query&&!type&&!audience&&!range&&sort==='recommended';
    const overview=$('#shop-home');
    const wasVisible=!overview.hidden;
    overview.hidden=!showOverview;
    if(showOverview)renderHome();
    if(wasVisible&&!showOverview)window.scrollTo(0,0);
    let visible=catalog.filter(p=>(!savedOnly||saved.includes(p.id))&&(activeCategory==='All'||p.category===activeCategory)&&(!type||p.type===type)&&(!audience||p.audience===audience||p.audience==='All businesses')&&(!query||query.split(/\s+/).every(word=>[p.name,p.description,p.category,p.subcategory,p.audience,p.type].join(' ').toLowerCase().includes(word)))&&(!range||(range==='quote'?p.price_cents==null:p.price_cents!=null&&(range==='under10'?p.price_cents<1000:range==='10to25'?p.price_cents>=1000&&p.price_cents<=2500:p.price_cents>2500))));
    if(sort==='az')visible.sort((a,b)=>a.name.localeCompare(b.name));
    if(sort==='low'||sort==='high')visible.sort((a,b)=>a.price_cents==null?b.price_cents==null?0:1:b.price_cents==null?-1:sort==='low'?a.price_cents-b.price_cents:b.price_cents-a.price_cents);
    if(sort==='recommended')visible.sort((a,b)=>(priority.includes(a.id)?priority.indexOf(a.id):99)-(priority.includes(b.id)?priority.indexOf(b.id):99));
    grid.innerHTML=visible.length?visible.map(card).join(''):'<div class="sh-shop-empty"><i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i><h3>No matching products</h3><p>Try a different search or clear your filters.</p><button class="sh-shop-primary" data-shop-action="reset" type="button">Clear filters</button></div>';
    const title=savedOnly?'Saved products':activeCategory==='All'?'Shop':activeCategory;
    updatePageTitle(title,showOverview?'Everything your business needs to start, grow, and operate.':'');
    $('#shop-results-title').textContent=savedOnly?'Saved products':activeCategory==='All'?'All products':activeCategory;
    $('#shop-results-count').textContent=visible.length+' result'+(visible.length===1?'':'s');
    root.querySelectorAll('[data-shop-count]').forEach(e=>e.textContent=cart.length);
    const savedBtn=$('[data-shop-action="saved"]');savedBtn.setAttribute('aria-pressed',String(savedOnly));savedBtn.classList.toggle('active',savedOnly);
    renderCategories();
  }
  function toast(msg) {
    const el=$('#shop-toast');el.textContent=msg;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.hidden=true},4500);
  }
  function openDialog(title,html) {
    $('#shop-dialog-title').textContent=title;$('#shop-dialog-content').innerHTML=html;
    if(!dlg.open)dlg.showModal();
  }
  function closeDialog(){if(dlg.open)dlg.close()}
  function showDetails(p) {
    const cardOptions=p.art==='business-card'&&!p.digital;
    const opts=cardOptions?'<div class="sh-shop-option-grid"><label>Quantity<select id="shop-card-quantity"><option value="100">100 cards — $50</option><option value="500">500 cards — $100</option><option value="1000">1,000 cards — $250</option></select></label><label>Finish<select id="shop-card-finish"><option value="Standard">Standard</option><option value="Glossy">Glossy (+$10)</option><option value="Matte">Matte (+$15)</option><option value="Soft touch">Soft touch (+$15)</option></select></label></div><div class="sh-shop-estimate">Print price <strong id="shop-card-estimate">$50.00</strong></div><p class="sh-shop-muted">Select your quantity and finish; any additional requirements will be confirmed separately.</p>':'';
    const setup=p.id==='new-business:State entity filing assistance (LLC / Corp)'?'registration':
      p.id==='new-business:Local city and county business licensing'?'licensing':'';
    const custom=setup?'<p class="sh-shop-muted"><strong>Your information stays private.</strong> Both options open the signed-in client portal. We never publish your answers on our website. Government filings you approve may become public records.</p>':p.booking&&!cardOptions?'<label class="sh-shop-notes">Your requirements (optional)<textarea id="shop-service-notes" rows="3" maxlength="650" placeholder="Tell us what you need..."></textarea></label>':'';
    let buttons=p.digital?'<button class="sh-shop-primary" data-shop-action="'+(cart.includes(p.id)?'cart':'add')+'" data-id="'+escape(p.id)+'">'+escape(actionFor(p))+'</button>':p.portal?'<a class="sh-shop-primary" href="https://portal.steadyhandsop.com/#'+escape(p.portal)+'">Choose plan in client portal</a>':'<button class="sh-shop-primary" data-shop-action="consult" data-id="'+escape(p.id)+'">'+(cardOptions?'Request print order':'Request a consultation')+'</button>';
    if(setup){
      const url='https://portal.steadyhandsop.com/business-setup.html?setup='+setup;
      buttons='<a rel="noreferrer" class="sh-shop-secondary" href="'+url+'-consult">Request a consultation</a>'+
        '<a rel="noreferrer" class="sh-shop-primary" href="'+url+'">No thanks, I’m ready <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></a>';
    }
    if(p.art==='website')buttons+='<a class="sh-shop-secondary" href="make-site.html">Make Your Site</a>';
    const content='<div class="sh-shop-detail">'+preview(p)+'<div><span class="sh-shop-card-tag">'+escape(p.type)+'</span><p>'+escape(p.description)+'</p><div class="sh-shop-price"><strong>'+escape(labelPrice(p))+'</strong><small>'+escape(priceNote(p))+'</small></div>'+(p.digital?'<p class="sh-shop-muted">Reusable digital product. Sign in to purchase, edit supported fields, and access your templates.</p>':'')+(p.includes?.length?'<h3>Included templates</h3><ul>'+p.includes.map(id=>'<li>'+escape(lookup(id)?.name||id)+'</li>').join('')+'</ul>':'')+opts+custom+'<div class="sh-shop-detail-actions">'+buttons+'</div></div></div>';
    openDialog(p.name,content);
  }
  function updateEstimate(){const q=$('#shop-card-quantity'),f=$('#shop-card-finish');if(!q||!f)return;$('#shop-card-estimate').textContent=money(({100:5000,500:10000,1000:25000})[q.value]+({Standard:0,Glossy:1000,Matte:1500,'Soft touch':1500})[f.value])}
  function add(p) {
    if(!p?.digital)return;
    if(cart.includes(p.id)){showCart();return}
    if(cart.some(id=>included(lookup(id)).some(i=>included(p).includes(i)))){closeDialog();toast('This selection overlaps with a template or bundle already in your cart. Remove the overlapping selection first.');return}
    cart.push(p.id);write(cartKey,cart);render();closeDialog();toast(p.name+' added to your cart.');
  }
  function showCart() {
    const items=cart.map(lookup).filter(Boolean);
    openDialog('Shopping Cart',items.length?'<div class="sh-shop-cart-list">'+items.map(p=>'<div class="sh-shop-cart-row">'+preview(p)+'<div><strong>'+escape(p.name)+'</strong><small>Digital · One-time purchase</small><button type="button" data-shop-action="remove" data-id="'+escape(p.id)+'">Remove</button></div><b>'+money(p.price_cents)+'</b></div>').join('')+'</div><div class="sh-shop-estimate">Estimated subtotal <strong>'+money(items.reduce((n,p)=>n+p.price_cents,0))+'</strong></div><p class="sh-shop-muted">Continue to your client portal to merge these selections into your account cart, check availability, apply discount codes and pay securely with Square. Final pricing and tax are confirmed there.</p><button class="sh-shop-primary sh-shop-full" type="button" data-shop-action="checkout">Continue to portal checkout '+icon('arrow-right')+'</button>':'<div class="sh-shop-empty"><i class="fa-solid fa-cart-shopping"></i><h3>Your selection is empty</h3><p>Browse digital products or open your existing account cart in the portal.</p><a class="sh-shop-primary" href="https://portal.steadyhandsop.com/?resource_view=cart#resources">Open portal cart</a></div>');
  }
  function checkout(){
    if(!cart.length)return;
    const url=new URL('https://portal.steadyhandsop.com/');
    url.searchParams.set('resource_cart',cart.join(','));
    url.hash='resources';
    // The portal validates the public IDs and merges them into the signed-in user's one purchase cart.
    // Keep the local selection until navigation starts; the portal is authoritative thereafter.
    cart=[];write(cartKey,cart);location.assign(url.href);
  }
  function consult(p){
    const selected=read(serviceKey),originalNotes=$('#shop-service-notes')?.value.trim()||'';
    let notes='Selected service: '+p.name+' — '+labelPrice(p)+'. '+priceNote(p)+'.'+(originalNotes?'\n'+originalNotes:'');
    if($('#shop-card-quantity'))notes='Print request: '+$('#shop-card-quantity').value+' cards, '+$('#shop-card-finish').value+' finish. Print price: '+$('#shop-card-estimate').textContent+'.'+(originalNotes?'\n'+originalNotes:'');
    if(!selected.includes(p.id))selected.push(p.id);
    if(!write(serviceKey,selected)){toast('Your browser is preventing storage. Please contact us to request a quote.');return}
    closeDialog();window.dispatchEvent(new Event('steady-services-changed'));
    window.dispatchEvent(new CustomEvent('steady-open-review',{detail:{notes}}));
  }
  for(const basket of document.querySelectorAll('.sh-basket, #sh-foot a[href="products-services.html#cart"]'))basket.addEventListener('click',e=>{
    if(e.metaKey||e.altKey||e.ctrlKey||e.shiftKey)return;
    e.preventDefault();
    showCart();
  });
  root.addEventListener('click',e=>{
    const el=e.target.closest('[data-shop-action]');if(!el)return;
    const a=el.dataset.shopAction,p=lookup(el.dataset.id);
    if(a==='details'&&p)showDetails(p);
    else if(a==='add')add(p);
    else if(a==='cart')showCart();
    else if(a==='close')closeDialog();
    else if(a==='checkout')checkout();
    else if(a==='remove'){cart=cart.filter(id=>id!==el.dataset.id);write(cartKey,cart);render();showCart()}
    else if(a==='consult'&&p)consult(p);
    else if(a==='category'){activeCategory=el.dataset.category;savedOnly=false;render();[...$('#shop-categories').children].find(b=>b.dataset.category===activeCategory)?.focus()}
    else if(a==='saved'){savedOnly=!savedOnly;activeCategory='All';render()}
    else if(a==='favorite'&&p){const parentGrid=el.closest('.sh-shop-grid');saved=saved.includes(p.id)?saved.filter(id=>id!==p.id):[...saved,p.id];write(savedKey,saved);render();[...(parentGrid||grid).querySelectorAll('.sh-shop-heart')].find(b=>b.dataset.id===p.id)?.focus();toast(saved.includes(p.id)?'Saved '+p.name:'Removed from saved products')}
    else if(a==='reset'){activeCategory='All';savedOnly=false;for(const id of ['shop-search','shop-type','shop-audience','shop-price'])$('#'+id).value='';$('#shop-sort').value='recommended';render()}
  });
  root.addEventListener('change',e=>{if(e.target.matches('#shop-card-quantity,#shop-card-finish'))updateEstimate()});
  $('#shop-filter-form')?.addEventListener('submit',e=>{e.preventDefault();render();});

  dlg.addEventListener('click',e=>{if(e.target===dlg)closeDialog()});
  if(!featured){
    $('#shop-home').hidden=true;
    $('#shop-listing').hidden=isUtility;
    $('#shop-custom').hidden=page!=='custom';
    $('#shop-track').hidden=page!=='track';
    $('#shop-support').hidden=isUtility;
    if(page==='custom')updatePageTitle('Custom Orders');
    if(page==='track')updatePageTitle('Track Order');
    savedOnly=page==='saved';
    if(categories.includes(params.get('category')))activeCategory=params.get('category');
    const audience=params.get('audience');
    if(audience&&[...$('#shop-audience').options].some(o=>o.value===audience))$('#shop-audience').value=audience;
    const service=params.get('service');
    $('#shop-search').value=service||params.get('q')||'';
    render();
    if(service){
      const p=catalog.find(x=>x.name.toLowerCase()===service.toLowerCase());
      if(p)showDetails(p);
    }
    if(location.hash==='#cart'){
      history.replaceState(null,'',location.pathname+location.search);
      showCart();
    }
  }else render();
  const sync=()=>{
    cart=read(cartKey).filter(id=>lookup(id)?.digital);
    saved=read(savedKey).filter(id=>lookup(id));
    render();
  };
  window.addEventListener('pageshow',e=>{if(e.persisted){closeDialog();sync()}});
  window.addEventListener('storage',e=>{if([cartKey,savedKey].includes(e.key))sync()});
})();
