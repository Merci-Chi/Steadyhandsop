/* Public navigation is page-based. In-page scrolling never changes the active link. */
(() => {
  const header = document.querySelector('#sh-mast'), footer = document.querySelector('#sh-foot');
  if (!header || !footer) return;
  const file = location.pathname.split('/').pop() || 'index.html';
  const portal = 'https://portal.steadyhandsop.com/';
  const logo = '<a class="sh-id" href="index.html" aria-label="Steady Hands home"><img src="images/logo.png" alt=""><img src="images/wordmark-white.png" alt="Steady Hands Operations"></a>';
  const brand = '<a class="sh-brand" href="index.html" aria-label="Steady Hands home"><img src="images/logo.png" alt=""><span class="sh-brand-name">Steady Hands</span><span class="sh-brand-divider" aria-hidden="true"></span><span class="sh-brand-subtitle">BUSINESS<br>OPERATIONS AGENCY</span></a>';
  const websiteLinks = [['make-site.html','Make Your Site'],['website-preview.html','Website Previews'],['pricing.html','Website Pricing']];
  const groups = [
    ['Resources', [['resources.html','Business Resources'],['business-license-steps.html','Business License Steps'],['resources.html#jurisdiction','Jurisdiction Lookup'],['resources.html#checklist','Application Checklist'],...websiteLinks,['faq.html','Frequently Asked Questions']]],
    ['About', [['about.html','About Steady Hands'],['references.html','Client References'],['#consultation','Book a Consultation']]]
  ];
  const link = ([url,label]) => url === '#consultation'
    ? '<button type="button" data-open-review>'+label+'</button>'
    : '<a href="'+url+'"'+(file===url?' aria-current="page"':'')+'>'+label+'</a>';
  // Restore the historical service groupings and link them to the current catalog.
  const serviceGroups = [["Business Setup",[["New Businesses"],["products-services.html?page=shop&service=Business%20registration%20%26%20filing%20assistance","Business registration &amp; filing assistance"],["products-services.html?page=shop&service=Federal%20EIN%20registration%20and%20faxing%20(IRS)","Federal EIN registration and faxing (IRS)"],["products-services.html?page=shop&service=Local%20city%20and%20county%20business%20licensing","Local city and county business licensing"],["Existing Businesses"],["products-services.html?page=shop&service=CRM%20and%20lead%20pipeline%20setup","CRM and lead pipeline setup"],["products-services.html?page=shop&service=Bookkeeping","Bookkeeping"]]],["Websites",[["New Businesses"],["products-services.html?page=shop&service=Website%20Development","Website Development"],["Existing Businesses"],["products-services.html?page=shop&service=Full%20website%20redesign","Full website redesign"],["products-services.html?page=shop&service=Mobile%20website%20optimization%20and%20speed%20fix","Mobile website optimization and speed fix"],["Non Profits"],["products-services.html?page=shop&service=%E2%80%9CSponsor%20a%20Need%E2%80%9D%20custom%20donation%20landing%20pages","“Sponsor a Need” custom donation landing pages"],["products-services.html?page=shop&service=Official%20nonprofit%20organization%20website","Official nonprofit organization website"],["products-services.html?page=shop&service=Volunteer%20sign-up%20forms%20and%20orientation%20pages","Volunteer sign-up forms and orientation pages"]]],["Email &amp; Online Accounts",[["New Businesses"],["products-services.html?page=shop&service=Domain%20Registration","Domain Registration"],["products-services.html?page=shop&service=Professional%20business%20email%20setup","Professional business email setup"],["Existing Businesses"],["products-services.html?page=shop&service=Online%20booking%20and%20scheduling%20integration","Online booking and scheduling integration"],["products-services.html?page=shop&service=Business%20email%20migration%20and%20cleanup","Business email migration and cleanup"],["products-services.html?page=shop&service=Email%20Newsletter%20Design%20%26%20Management","Email Newsletter Design &amp; Management"],["Non Profits"],["products-services.html?page=shop&service=Google%20Workspace%20for%20Nonprofits%20setup","Google Workspace for Nonprofits setup"],["products-services.html?page=shop&service=Canva%20for%20Nonprofits%20setup","Canva for Nonprofits setup"]]],["Business Cards &amp; Paper Goods",[["New Businesses"],["products-services.html?page=shop&service=Premium%20business%20cards","Premium business cards"],["products-services.html?page=shop&service=Grand%20opening%20flyers","Grand opening flyers"],["products-services.html?page=shop&service=Launch%20pamphlets%20and%20brochures","Launch pamphlets and brochures"],["Existing Businesses"],["products-services.html?page=shop&service=Promotional%20direct-mail%20flyers","Promotional direct-mail flyers"],["products-services.html?page=shop&service=Service%20menu%20and%20pricing%20brochure%20design","Service menu and pricing brochure design"],["products-services.html?page=shop&service=Customer%20loyalty%20cards%20and%20promotional%20stickers","Customer loyalty cards and promotional stickers"],["Non Profits"],["products-services.html?page=shop&service=Donor%20appreciation%20postcards","Donor appreciation postcards"]]],["Signs, Stickers &amp; QR Codes",[["New Businesses"],["products-services.html?page=shop&service=Dynamic%20QR%20code%20creation","Dynamic QR code creation"],["products-services.html?page=shop&service=Branded%20stickers%20and%20product%20labels","Branded stickers and product labels"],["products-services.html?page=shop&service=Window%20decals%20and%20signage","Window decals and signage"],["Non Profits"],["products-services.html?page=shop&service=Event%20donation%20QR%20code%20signage","Event donation QR code signage"],["products-services.html?page=shop&service=Event%20banners%20and%20physical%20pop-up%20signage","Event banners and physical pop-up signage"]]],["Google &amp; Reviews",[["New Businesses"],["products-services.html?page=shop&service=Google%20Business%20Profile%20setup%20and%20verification","Google Business Profile setup and verification"],["Existing Businesses"],["products-services.html?page=shop&service=Google%20review%20generation%20and%20review-capture%20QR%20cards","Google review generation and review-capture QR cards"],["products-services.html?page=shop&service=Local%20SEO%20map%20ranking%20optimization","Local SEO map ranking optimization"],["Non Profits"],["products-services.html?page=shop&service=Google%20for%20Nonprofits%20application%20(Google%20Ad%20Grants)","Google for Nonprofits application (Google Ad Grants)"]]],["Calls &amp; Appointments",[["Existing Businesses"],["products-services.html?page=shop&service=Appointment%20setting%20infrastructure","Appointment setting infrastructure"]]],["Donations &amp; Wish Lists",[["Non Profits"],["products-services.html?page=shop&service=Online%20recurring%20donation%20portal%20setup%20(Stripe%2C%20Apple%20Pay)","Online recurring donation portal setup (Stripe, Apple Pay)"],["products-services.html?page=shop&service=Curated%20Amazon%20charity%20wish%20list%20setup","Curated Amazon charity wish list setup"],["products-services.html?page=shop&service=Curated%20Target%20charity%20registry%20setup","Curated Target charity registry setup"]]],["Designs &amp; Presentations",[["Non Profits"],["products-services.html?page=shop&service=Annual%20community%20impact%20one-sheeter","Annual community impact one-sheeter"],["products-services.html?page=shop&service=Corporate%20sponsorship%20pitch%20deck%20design","Corporate sponsorship pitch deck design"]]]];
  const productsMenu = `<a class="sh-shop-all-link" href="products-services.html?page=shop">Shop <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
    <div class="sh-service-menu-label">Choose what you need</div>
    ${serviceGroups.map(([name,items])=>`<details class="sh-service-group"><summary>${name}<span class="sh-service-count">${items.filter(item=>item.length===2).length}</span><i class="bi bi-chevron-down" aria-hidden="true"></i></summary><div class="sh-service-items">${items.map(item=>item.length===1?'<div class="sh-service-audience">'+item[0]+'</div>':link(item)).join('')}</div></details>`).join('')}
    <a href="products-services.html?page=shop&category=Digital%20Templates">Digital Templates</a>
    <a href="products-services.html?page=shop&category=Bundles%20%26%20Packages">Bundles &amp; Packages</a>`;
  const productsDropdown = `<div class="sh-group sh-products-group"><button type="button" aria-expanded="false" aria-controls="sh-products-menu" class="sh-disclose ${file==='products-services.html'?'sh-here':''}">Products &amp; Services<i class="bi bi-chevron-down" aria-hidden="true"></i></button><div class="sh-links sh-products-menu" id="sh-products-menu" hidden>${productsMenu}</div></div>`;
  const menu = groups.map(([name,items],i)=>`<div class="sh-group"><button type="button" aria-expanded="false" aria-controls="sh-links-${i}" class="sh-disclose ${items.some(([url])=>file===url)?'sh-here':''}">${name}<i class="bi bi-chevron-down" aria-hidden="true"></i></button><div class="sh-links" id="sh-links-${i}" hidden>${items.map(link).join('')}</div></div>`).join('');
  header.insertAdjacentHTML('afterbegin',`<div class="sh-bar">${brand}
    <div class="sh-nav" role="navigation" aria-label="Main navigation" id="sh-nav">
      ${link(['index.html','Home'])}${productsDropdown}${menu}${link(['index.html#reviews','Reviews'])}
      <a class="sh-mobile-portal" href="${portal}">Client Portal</a>
    </div>
    <div class="sh-tools"><a class="sh-basket" aria-label="Shopping cart" href="products-services.html#cart"><i class="bi bi-cart3" aria-hidden="true"></i><span hidden></span></a>
      <a href="${portal}" class="sh-client">Client Portal <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
      <button class="sh-hamb" aria-label="Open navigation" aria-expanded="false" aria-controls="sh-nav"><i class="bi bi-list" aria-hidden="true"></i></button>
    </div></div>`);
  {
    const isShop=file==='products-services.html';
    const params=new URLSearchParams(location.search);
    const page=params.get('page')==='home'?'shop':params.get('page')||'shop';
    const category=params.get('category')||'All';
    const items=[
      ['Shop','products-services.html?page=shop',page==='shop'&&category==='All'],
      ['Print & Marketing','products-services.html?page=shop&category=Marketing%20%26%20Print',page==='shop'&&category==='Marketing & Print'],
      ['Digital Products','products-services.html?page=shop&category=Digital%20Templates',page==='shop'&&category==='Digital Templates'],
      ['Websites & Hosting','products-services.html?page=shop&category=Websites%20%26%20Hosting',page==='shop'&&category==='Websites & Hosting'],
      ['Bundles','products-services.html?page=shop&category=Bundles%20%26%20Packages',page==='shop'&&category==='Bundles & Packages'],
      ['Custom Orders','products-services.html?page=custom',page==='custom'],
      ['Track Order','products-services.html?page=track',page==='track']
    ];
    header.insertAdjacentHTML('beforeend','<nav class="sh-shop-nav" aria-label="Shop navigation"><div class="sh-shop-nav-inner">'+items.map(([label,href,active])=>'<a href="'+href+'"'+(isShop&&active?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</div></nav>');
  }
  const shopRow=header.querySelector('.sh-shop-nav-inner');
  // Include both sticky rows in anchor scroll offsets.
  const syncHeaderHeight=()=>document.documentElement.style.setProperty('--sh-mast-height',header.offsetHeight+'px');
  syncHeaderHeight();
  if(typeof ResizeObserver!=='undefined')new ResizeObserver(syncHeaderHeight).observe(header);
  if(shopRow){
    const active=shopRow.querySelector('[aria-current="page"]');
    if(active)shopRow.scrollLeft=Math.max(0,active.offsetLeft-shopRow.offsetLeft-shopRow.clientWidth/2+active.offsetWidth/2);
  }
  const tools=header.querySelector('.sh-tools');
  tools.prepend(header.querySelector('.language-picker'));
  footer.insertAdjacentHTML('afterbegin',`<div class="sh-footgrid"><div>${logo}<a href="tel:+17023726399">(702) 372-6399</a><a href="mailto:support@steadyhandsop.com">support@steadyhandsop.com</a></div>
   <div><strong>Shop</strong>${link(['products-services.html?page=shop','Shop all products'])}${['Business Setup','Digital Templates','Marketing & Print','Bundles & Packages'].map(c=>link(['products-services.html?category='+encodeURIComponent(c),c])).join('')}</div>
   <div><strong>Websites</strong>${websiteLinks.concat([['references.html','Client References']]).map(link).join('')}</div>
   <div><strong>Company</strong>${groups[1][1].map(link).join('')}${link(['index.html#reviews','Reviews'])}</div>
   <div><strong>Support</strong>${link([portal,'Client Portal'])}${link(['faq.html','FAQ'])}${link(['resources.html','Business Resources'])}${link([portal+'#support','Help &amp; Support'])}</div></div>`);
  if(file==='products-services.html'){
    footer.querySelector('.sh-footgrid').innerHTML=`<div>${logo}<p class="sh-shop-footer-copy">Everything your business needs to start, grow, and operate.</p><a href="tel:+17023726399">(702) 372-6399</a></div>
    <div><strong>Shop</strong><a href="products-services.html?page=shop">All products</a><a href="products-services.html?page=saved">Saved items</a><a href="products-services.html#cart">Shopping cart</a></div>
    <div><strong>Support</strong><a href="products-services.html?page=track">Track an order</a><a href="faq.html">Help center</a><button type="button" data-sh-terms-open aria-haspopup="dialog" aria-controls="sh-terms-overlay">Store policies</button><a href="products-services.html?page=custom">Custom requests</a></div>
    <div><strong>Steady Hands</strong><a href="index.html">Main website</a><a href="${portal}">Client portal</a><a href="mailto:support@steadyhandsop.com">Email us</a></div>`;
  }
  const nav=header.querySelector('.sh-nav'),toggle=header.querySelector('.sh-hamb');
  header.querySelectorAll('.sh-service-group').forEach(group=>group.addEventListener('toggle',()=>{
    if(group.open)header.querySelectorAll('.sh-service-group[open]').forEach(other=>{if(other!==group)other.open=false});
  }));
  function collapse(){
    header.querySelectorAll('.sh-disclose').forEach(b=>{b.setAttribute('aria-expanded','false');b.nextElementSibling.hidden=true});
  }
  function mobile(open){
    nav.classList.toggle('sh-open',open);
    toggle.setAttribute('aria-expanded',String(open));
    toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation');
    toggle.firstElementChild.className=open?'bi bi-x-lg':'bi bi-list';
    collapse();
  }
  toggle.onclick=()=>mobile(!nav.classList.contains('sh-open'));
  nav.addEventListener('click',e=>{
    const b=e.target.closest('.sh-disclose');
    if(!b){if(e.target.closest('a,button'))mobile(false);return}
    const opening=b.nextElementSibling.hidden;collapse();
    if(opening){b.nextElementSibling.hidden=false;b.setAttribute('aria-expanded','true')}
  });
  document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('.language-picker'))mobile(false)});
  header.addEventListener('focusout',e=>{if(e.relatedTarget&&!header.contains(e.relatedTarget))mobile(false)});
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return;
    const active=header.querySelector('.sh-disclose[aria-expanded="true"]');
    if(active){collapse();active.focus()}else if(nav.classList.contains('sh-open')){mobile(false);toggle.focus()}
  });
  matchMedia('(max-width: 1100px)').addEventListener('change',()=>mobile(false));
  const basket=header.querySelector('.sh-basket'),count=basket.querySelector('span');
  function update(){
    let n=0;try{const arr=JSON.parse(localStorage.getItem('steadyhands.storefront.pending-resources.v1'));if(Array.isArray(arr))n=arr.length}catch{}
    count.textContent=n;count.hidden=!n;basket.setAttribute('aria-label','Shopping cart, '+n+(n===1?' item':' items'));
  }
  basket.addEventListener('click',()=>mobile(false));
  for(const type of ['pageshow','storage','sh-cart-change'])window.addEventListener(type,update);
  update();
})();


/* Steady Hands shared support reporting (safe diagnostic categories only). */
;(()=>{if(window.SHSupport||window.__shSupportLoading)return;window.__shSupportLoading=true;const s=document.createElement('script');s.src='/support-reporter.js?v=20261229-support-v1';s.async=true;s.onerror=()=>{window.__shSupportLoading=false};(document.head||document.documentElement)?.appendChild?.(s)})();
