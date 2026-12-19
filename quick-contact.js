/* Shared, client-side contact request drawer. No personal information is stored or sent until a visitor opens their own messaging app. */
(() => {
  if (!document.querySelector('#sh-mast') || document.querySelector('#sh-contact-widget')) return;
  const PHONE = '+17023726399';
  const EMAIL = 'kiara@steadyhandsop.com';
  const widget = document.createElement('aside');
  widget.id = 'sh-contact-widget';
  widget.className = 'sh-quick-contact';
  widget.setAttribute('aria-label', 'Contact Steady Hands');
  widget.innerHTML = '<button type="button" class="sh-qc-tab" aria-expanded="false" aria-controls="sh-qc-panel"><i class="bi bi-chat-dots-fill" aria-hidden="true"></i><span>Contact Us</span></button>' +
    '<section id="sh-qc-panel" class="sh-qc-panel" aria-labelledby="sh-qc-title" aria-hidden="true" inert>' +
      '<div class="sh-qc-head"><h2 id="sh-qc-title">Contact the Owner</h2><button type="button" class="sh-qc-close" aria-label="Close contact card"><i class="bi bi-x-lg" aria-hidden="true"></i></button></div>' +
      '<div class="sh-qc-content"><div class="sh-qc-owner"><div class="sh-qc-avatar" aria-hidden="true">KW</div><div><strong>Kiara Williams</strong><span>Owner and Founder</span><a href="tel:+17023726399">+1 (702) 372-6399</a><a href="mailto:kiara@steadyhandsop.com">kiara@steadyhandsop.com</a></div></div>' +
      '<fieldset class="sh-qc-modes"><legend>How would you like to contact me?</legend><div class="sh-qc-mode-row"><label><input type="radio" name="sh-qc-mode" value="text" checked><span><i class="bi bi-chat-text" aria-hidden="true"></i> Text</span></label><label><input type="radio" name="sh-qc-mode" value="call"><span><i class="bi bi-telephone" aria-hidden="true"></i> Call</span></label><label><input type="radio" name="sh-qc-mode" value="email"><span><i class="bi bi-envelope" aria-hidden="true"></i> Email</span></label></div></fieldset>' +
      '<div class="sh-qc-call" hidden><a class="sh-qc-primary" href="tel:+17023726399"><i class="bi bi-telephone-fill" aria-hidden="true"></i> Call Kiara</a><p>Prefer a callback? Fill out the request below and send it by text.</p></div>' +
      '<form class="sh-qc-form"><h3>Contact request</h3><label for="sh-qc-name">Your name</label><input id="sh-qc-name" name="name" autocomplete="name" placeholder="Full name" maxlength="100" required>' +
      '<label for="sh-qc-message">What can I help you with?</label><textarea id="sh-qc-message" name="message" placeholder="Tell me a little about what you need…" rows="3" maxlength="1500" required></textarea>' +
      '<div class="sh-qc-reply"><div><label for="sh-qc-preference">Best way to reach you</label><select id="sh-qc-preference" name="preference"><option value="text">Text</option><option value="call">Call</option><option value="email">Email</option></select></div><div><label for="sh-qc-contact" id="sh-qc-contact-label">Your phone number</label><input id="sh-qc-contact" name="contact" type="tel" autocomplete="tel" placeholder="(555) 123-4567" maxlength="150" required></div></div>' +
      '<div class="sh-qc-preview"><label for="sh-qc-preview">Your message preview</label><textarea id="sh-qc-preview" rows="4" readonly></textarea><button type="button" class="sh-qc-copy"><i class="bi bi-copy" aria-hidden="true"></i> Copy message</button></div>' +
      '<button type="submit" class="sh-qc-primary sh-qc-send"><i class="bi bi-chat-text-fill" aria-hidden="true"></i> Open text message</button><p class="sh-qc-note">Opens your messaging app with the request filled in. You choose when to send it.</p><p class="sh-qc-status" role="status" aria-live="polite"></p></form></div></section>';
  document.body.append(widget);
  const $ = s => widget.querySelector(s);
  const tab = $('.sh-qc-tab'), panel = $('.sh-qc-panel'), close = $('.sh-qc-close'), form = $('.sh-qc-form');
  const name = $('#sh-qc-name'), message = $('#sh-qc-message'), preference = $('#sh-qc-preference');
  const contact = $('#sh-qc-contact'), preview = $('#sh-qc-preview'), status = $('.sh-qc-status');
  const mode = () => $('input[name="sh-qc-mode"]:checked').value;
  let open = false;
  const setOpen = value => {
    open = value;
    widget.classList.toggle('is-open', value);
    tab.setAttribute('aria-expanded', String(value));
    if (value) {
      panel.setAttribute('aria-hidden', 'false');
      panel.inert = false;
      tab.setAttribute('tabindex', '-1');
      close.focus({preventScroll:true});
    } else {
      tab.removeAttribute('tabindex');
      tab.focus({preventScroll:true});
      panel.setAttribute('aria-hidden', 'true');
      panel.inert = true;
    }
  };
  tab.addEventListener('click', () => setOpen(true));
  document.addEventListener('click', e => {
    const trigger = e.target.closest('[data-open-quick-contact]');
    if (!trigger || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    setOpen(true);
  });
  close.addEventListener('click', () => setOpen(false));
  document.addEventListener('keydown', e => { if (open && e.key === 'Escape' && widget.contains(document.activeElement)) { e.preventDefault(); setOpen(false); } });
  function updatePreview() {
    const who = name.value.trim() || '[your name]';
    const body = message.value.trim() || '[your message]';
    const reply = contact.value.trim() || (preference.value === 'email' ? '[your email address]' : '[your phone number]');
    preview.value = 'Hey Kiara! This is ' + who + ', I wanted to reach out to you about: ' + body + (/[.!?]$/.test(body) ? '' : '.') + '\n\nThe best way to reach me is by ' + preference.value + ': ' + reply + '.\n\nThanks!';
  }
  function updatePreference() {
    const email = preference.value === 'email';
    contact.type = email ? 'email' : 'tel';
    contact.autocomplete = email ? 'email' : 'tel';
    contact.inputMode = email ? 'email' : 'tel';
    contact.placeholder = email ? 'you@example.com' : '(555) 123-4567';
    $('#sh-qc-contact-label').textContent = email ? 'Your email address' : 'Your phone number';
    contact.setCustomValidity('');
    updatePreview();
  }
  function updateMode() {
    const m = mode(), email = m === 'email';
    $('.sh-qc-call').hidden = m !== 'call';
    $('.sh-qc-send').innerHTML = '<i class="bi ' + (email ? 'bi-envelope-fill' : 'bi-chat-text-fill') + '" aria-hidden="true"></i> ' + (email ? 'Open email request' : m === 'call' ? 'Text a callback request' : 'Open text message');
    $('.sh-qc-note').textContent = email ? 'Opens your email app with the request filled in. You choose when to send it.' : 'Opens your messaging app with the request filled in. You choose when to send it.';
    if (!contact.value.trim()) preference.value = m;
    updatePreference();
    status.textContent = '';
  }
  widget.querySelectorAll('input[name="sh-qc-mode"]').forEach(el => el.addEventListener('change', updateMode));
  preference.addEventListener('change', updatePreference);
  form.addEventListener('input', () => { contact.setCustomValidity(''); status.textContent = ''; updatePreview(); });
  function validate() {
    name.setCustomValidity(name.value.trim() ? '' : 'Enter your name.');
    message.setCustomValidity(message.value.trim() ? '' : 'Enter a short message.');
    contact.setCustomValidity(preference.value === 'email' ? '' : contact.value.replace(/\D/g,'').length >= 7 ? '' : 'Enter a valid phone number with at least 7 digits.');
    return form.reportValidity();
  }
  form.addEventListener('input', () => { name.setCustomValidity(''); message.setCustomValidity(''); });
  function messageLink() {
    const body = encodeURIComponent(preview.value);
    if (mode() === 'email') return 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Contact request — ' + name.value.trim()) + '&body=' + body;
    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    return 'sms:' + PHONE + (ios ? '&body=' : '?body=') + body;
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    if (!validate()) return;
    updatePreview();
    status.textContent = 'If your app does not open, use Copy message to send it manually.';
    location.href = messageLink();
  });
  $('.sh-qc-copy').addEventListener('click', async () => {
    if (!validate()) return;
    updatePreview();
    try { await navigator.clipboard.writeText(preview.value); status.textContent = 'Message copied. Paste it into your text or email app.'; }
    catch { preview.focus(); preview.select(); status.textContent = 'Select and copy the message above.'; }
  });
  updateMode();
})();
