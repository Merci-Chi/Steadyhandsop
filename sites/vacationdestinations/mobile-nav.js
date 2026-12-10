/* Accessible responsive navigation; ordinary links remain usable without JavaScript. */
(() => {
  const header = document.querySelector('.reference-header');
  const toggle = header?.querySelector('.vd-menu-toggle');
  const nav = header?.querySelector('.main-nav');
  if (!header || !toggle || !nav) return;
  const mobile = window.matchMedia('(max-width: 760px)');
  const setOpen = (open) => {
    header.classList.toggle('vd-menu-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  };
  header.classList.add('vd-menu-ready');
  setOpen(false);
  toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
  header.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false); toggle.focus();
    }
  });
  header.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    if (mobile.matches) setOpen(false);
  }));
  document.addEventListener('pointerdown', (event) => {
    if (mobile.matches && !header.contains(event.target)) setOpen(false);
  });
  const onResize = () => setOpen(false);
  if (mobile.addEventListener) mobile.addEventListener('change', onResize);
  else if (mobile.addListener) mobile.addListener(onResize);
})();
