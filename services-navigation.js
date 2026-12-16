(() => {
  'use strict';
  // Shared navigation: the unified catalog replaces the old industry chooser.
  // Keep old landing-page URLs available for existing bookmarks and search results.
  for (const [id, cls] of [['services-menu','nav-link'],['mobile-services-menu','mobile-nav-link']]) {
    const panel = document.getElementById(id);
    if (!panel) continue;
    const wrapper = panel.closest('.nav-dropdown,.mobile-nav-dropdown');
    if (!wrapper) continue;
    const link = document.createElement('a');
    link.className = cls;
    link.href = 'index.html#products-services';
    link.textContent = 'Products & Services';
    wrapper.replaceWith(link);
  }
  for (const id of ['industries-menu','mobile-industries-menu']) {
    document.getElementById(id)?.closest('.nav-dropdown,.mobile-nav-dropdown')?.remove();
  }
  // Retain nested resource disclosures.
  for (const menu of document.querySelectorAll('#resources-menu,#mobile-resources-menu')) {
    const toggles = [...menu.querySelectorAll('.services-group-trigger')];
    const closeAll = () => toggles.forEach(toggle => {
      toggle.setAttribute('aria-expanded', 'false');
      const panel = document.getElementById(toggle.getAttribute('aria-controls'));
      if (panel) panel.hidden = true;
    });
    toggles.forEach(toggle => toggle.addEventListener('click', event => {
      event.stopPropagation();
      const opening = toggle.getAttribute('aria-expanded') !== 'true';
      closeAll();
      if (opening) {
        toggle.setAttribute('aria-expanded', 'true');
        const panel = document.getElementById(toggle.getAttribute('aria-controls'));
        if (panel) panel.hidden = false;
      }
    }));
    const outer = document.querySelector('[aria-controls="'+menu.id+'"]');
    if (outer) new MutationObserver(() => {
      if (outer.getAttribute('aria-expanded') !== 'true') closeAll();
    }).observe(outer, {attributes:true,attributeFilter:['aria-expanded']});
  }
})();
