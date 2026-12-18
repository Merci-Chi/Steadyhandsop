'use strict';
(() => {
  if(location.hash==='#products-services'||location.hash==='#cart'){
    location.replace('products-services.html'+location.search+(location.hash==='#cart'?'#cart':''));
    return;
  }
  const preview = document.querySelector('.sh-showcase-preview');
  if (preview) {
    const tabs = [...preview.querySelectorAll('[role="tab"]')];
    function selectTab(tab, focus = false) {
      for (const item of tabs) {
        const active = item === tab;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      }
      if (focus) tab.focus();
    }
    tabs.forEach((tab, index) => {
      tab.addEventListener('click', () => selectTab(tab));
      tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;
        event.preventDefault();
        selectTab(tabs[next], true);
      });
    });
    const openLink = document.querySelector('[data-home-preview-link]');
    if (openLink) openLink.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      selectTab(tabs[0]);
      if (location.hash !== '#website-preview') history.pushState(null, '', '#website-preview');
      const input = document.querySelector('#home-preview-code');
      preview.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
      input?.focus({preventScroll: true});
    });
  }
  const form = document.querySelector('#home-preview-code-form');
  if (!form) return;
  const input = document.querySelector('#home-preview-code');
  const status = document.querySelector('#home-preview-code-message');
  form.addEventListener('submit', event => {
    event.preventDefault();
    const code = input.value.trim();
    if (!code) return;
    // Use the existing public preview map for known codes. Otherwise let the
    // original preview page resolve site keys (including portal-backed keys).
    const previews = window.STEADY_HANDS?.previews || {};
    const match = Object.entries(previews).find(([key]) => key.toLowerCase() === code.toLowerCase());
    if (match) {
      const destination = new URL(match[1], location.href);
      if (destination.protocol === 'https:' || destination.protocol === 'http:') {
        location.assign(destination.href);
        return;
      }
    }
    status.textContent = 'Checking your preview code…';
    location.assign('website-preview.html?code=' + encodeURIComponent(code));
  });
})();
