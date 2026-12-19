// Use ordinary links on phones and when the visitor wants a separate tab.
document.addEventListener('click', event => {
  const link = event.target.closest('a[data-sh-legal]');
  if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey ||
      event.shiftKey || event.altKey || !window.HTMLDialogElement || matchMedia('(max-width:640px)').matches) return;
  event.preventDefault();
  const dialog = document.createElement('dialog');
  dialog.className = 'sh-legal-window';
  dialog.setAttribute('aria-label',link.textContent);
  dialog.innerHTML = '<div><a target="_blank" rel="noopener">Open in new tab</a><button type="button">Close</button></div><iframe></iframe>';
  const frame = dialog.querySelector('iframe');
  frame.title = link.textContent;
  frame.src = dialog.querySelector('a').href = link.href;
  dialog.querySelector('button').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  function closeFromDocument(e) {
    if (e.origin === location.origin && e.source === frame.contentWindow && e.data === 'sh-close-legal') dialog.close();
  }
  window.addEventListener('message', closeFromDocument);
  dialog.onclose = () => {
    window.removeEventListener('message', closeFromDocument);
    dialog.remove();
    link.focus({preventScroll:true});
  };
  document.body.append(dialog);
  dialog.showModal();
});
