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
    ['About', [['about.html','About Steady Hands'],['references.html','Client References'],['contact.html','Contact Us'],['#consultation','Book a Consultation']]]
  ];
  const link = ([url,label]) => url === '#consultation'
    ? '<button type="button" data-open-review>'+label+'</button>'
    : '<a href="'+url+'"'+(file===url?' aria-current="page"':'')+'>'+label+'</a>';
  const menu = groups.map(([name,items],i)=>`<div class="sh-group"><button type="button" aria-expanded="false" aria-controls="sh-links-${i}" class="sh-disclose ${items.some(([url])=>file===url)?'sh-here':''}">${name}<i class="bi bi-chevron-down" aria-hidden="true"></i></button><div class="sh-links" id="sh-links-${i}" hidden>${items.map(link).join('')}</div></div>`).join('');
  header.insertAdjacentHTML('afterbegin',`<div class="sh-bar">${brand}
    <div class="sh-nav" role="navigation" aria-label="Main navigation" id="sh-nav">
      ${link(['index.html','Home'])}${link(['products-services.html','Shop'])}${menu}
      <a class="sh-mobile-portal" href="${portal}">Client Portal</a>
    </div>
    <div class="sh-tools"><a class="sh-basket" aria-label="Shopping cart" href="products-services.html#cart"><i class="bi bi-cart3" aria-hidden="true"></i><span hidden></span></a>
      <a href="${portal}" class="sh-client">Client Portal <i class="bi bi-arrow-right" aria-hidden="true"></i></a>
      <button class="sh-hamb" aria-label="Open navigation" aria-expanded="false" aria-controls="sh-nav"><i class="bi bi-list" aria-hidden="true"></i></button>
    </div></div>`);
  if(file==='products-services.html'){
    const params=new URLSearchParams(location.search);
    const page=params.get('page')||((params.has('category')||params.has('audience')||params.has('service')||params.has('q'))?'shop':'home');
    const category=params.get('category')||'All';
    const items=[
      ['Home','products-services.html',page==='home'],
      ['Shop All','products-services.html?page=shop',page==='shop'&&category==='All'],
      ['Print & Marketing','products-services.html?page=shop&category=Marketing%20%26%20Print',page==='shop'&&category==='Marketing & Print'],
      ['Digital Products','products-services.html?page=shop&category=Digital%20Templates',page==='shop'&&category==='Digital Templates'],
      ['Websites & Hosting','products-services.html?page=shop&category=Websites%20%26%20Hosting',page==='shop'&&category==='Websites & Hosting'],
      ['Bundles','products-services.html?page=shop&category=Bundles%20%26%20Packages',page==='shop'&&category==='Bundles & Packages'],
      ['Custom Orders','products-services.html?page=custom',page==='custom'],
      ['Track Order','products-services.html?page=track',page==='track']
    ];
    header.insertAdjacentHTML('beforeend','<nav class="sh-shop-nav" aria-label="Shop navigation"><div class="sh-shop-nav-inner">'+items.map(([label,href,active])=>'<a href="'+href+'"'+(active?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</div></nav>');
  }
  const shopRow=header.querySelector('.sh-shop-nav-inner');
  if(shopRow){
    const active=shopRow.querySelector('[aria-current="page"]');
    if(active)shopRow.scrollLeft=Math.max(0,active.offsetLeft-shopRow.offsetLeft-shopRow.clientWidth/2+active.offsetWidth/2);
  }
  const tools=header.querySelector('.sh-tools');
  tools.prepend(header.querySelector('.language-picker'));
  footer.insertAdjacentHTML('afterbegin',`<div class="sh-footgrid"><div>${logo}<a href="tel:+17023726399">(702) 372-6399</a><a href="mailto:support@steadyhandsop.com">support@steadyhandsop.com</a></div>
   <div><strong>Shop</strong>${link(['products-services.html?page=shop','Shop all products'])}${['Business Setup','Digital Templates','Marketing & Print','Bundles & Packages'].map(c=>link(['products-services.html?category='+encodeURIComponent(c),c])).join('')}</div>
   <div><strong>Websites</strong>${websiteLinks.concat([['references.html','Client References']]).map(link).join('')}</div>
   <div><strong>Company</strong>${groups[1][1].map(link).join('')}</div>
   <div><strong>Support</strong>${link([portal,'Client Portal'])}${link(['faq.html','FAQ'])}${link(['resources.html','Business Resources'])}${link([portal+'#support','Help &amp; Support'])}</div></div>`);
  if(file==='products-services.html'){
    footer.querySelector('.sh-footgrid').innerHTML=`<div>${logo}<p class="sh-shop-footer-copy">Everything your business needs to start, grow, and operate.</p><a href="tel:+17023726399">(702) 372-6399</a></div>
    <div><strong>Shop</strong><a href="products-services.html?page=shop">All products</a><a href="products-services.html?page=saved">Saved items</a><a href="products-services.html#cart">Shopping cart</a></div>
    <div><strong>Support</strong><a href="products-services.html?page=track">Track an order</a><a href="faq.html">Help center</a><button type="button" data-sh-terms-open aria-haspopup="dialog" aria-controls="sh-terms-overlay">Store policies</button><a href="products-services.html?page=custom">Custom requests</a></div>
    <div><strong>Steady Hands</strong><a href="index.html">Main website</a><a href="${portal}">Client portal</a><a href="mailto:support@steadyhandsop.com">Email us</a></div>`;
  }
  const nav=header.querySelector('.sh-nav'),toggle=header.querySelector('.sh-hamb');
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
