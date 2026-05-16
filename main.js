/* G&H WaterCure — front-end JS
   - Mobile nav toggle
   - Quote form submission via fetch (Formspree by default)
   - Inline validation + ARIA live status
*/
(function () {
  'use strict';

  /* ---------- Mobile nav ---------- */
  const navToggle = document.querySelector('.nav-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function setNav(open) {
    if (!navToggle || !mobileNav) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileNav.dataset.open = String(open);
  }

  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', () => {
      const open = navToggle.getAttribute('aria-expanded') === 'true';
      setNav(!open);
    });
    mobileNav.addEventListener('click', (e) => {
      if (e.target.tagName === 'A') setNav(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setNav(false);
    });
  }

  /* ---------- Quote form ---------- */
  const form = document.getElementById('quote-form');
  if (!form) return;

  const status = form.querySelector('.form-status');
  const submitBtn = form.querySelector('.submit');
  const submitText = form.querySelector('.submit-text');

  const fields = {
    name: form.querySelector('#qf-name'),
    postcode: form.querySelector('#qf-postcode'),
    email: form.querySelector('#qf-email'),
    phone: form.querySelector('#qf-phone'),
  };
  const honeypot = form.querySelector('#qf-website');

  const errorEls = {};
  Object.keys(fields).forEach((key) => {
    errorEls[key] = form.querySelector(`[data-error-for="qf-${key}"]`);
  });

  function setError(key, message) {
    const input = fields[key];
    const el = errorEls[key];
    if (!input || !el) return;
    if (message) {
      input.classList.add('invalid');
      input.setAttribute('aria-invalid', 'true');
      el.textContent = message;
    } else {
      input.classList.remove('invalid');
      input.removeAttribute('aria-invalid');
      el.textContent = '';
    }
  }

  function clearAllErrors() {
    Object.keys(fields).forEach((k) => setError(k, ''));
  }

  function setStatus(message, state) {
    if (!status) return;
    status.textContent = message;
    status.dataset.state = state || '';
  }

  function validate() {
    let ok = true;
    clearAllErrors();

    const name = fields.name.value.trim();
    if (name.length < 2) { setError('name', 'Please enter your name.'); ok = false; }

    const postcode = fields.postcode.value.trim();
    // UK postcode (case-insensitive). Same regex as the input pattern.
    const ukPostcode = /^([Gg][Ii][Rr] 0[Aa]{2})|((([A-Za-z][0-9]{1,2})|(([A-Za-z][A-Ha-hJ-Yj-y][0-9]{1,2})|(([A-Za-z][0-9][A-Za-z])|([A-Za-z][A-Ha-hJ-Yj-y][0-9]?[A-Za-z]))))\s?[0-9][A-Za-z]{2})$/;
    if (!ukPostcode.test(postcode)) { setError('postcode', 'Enter a valid UK postcode.'); ok = false; }

    const email = fields.email.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setError('email', 'Enter a valid email.'); ok = false; }

    const services = form.querySelectorAll('input[name="services"]:checked');
    if (services.length === 0) {
      setStatus('Pick at least one service.', 'error');
      ok = false;
    }

    return ok;
  }

  // Live-clear errors while typing
  Object.entries(fields).forEach(([key, input]) => {
    if (!input) return;
    input.addEventListener('input', () => {
      if (input.classList.contains('invalid')) setError(key, '');
      if (status && status.dataset.state === 'error') setStatus('', '');
    });
  });

  function setSent() {
    submitText.textContent = '✓ Sent — reply within the hour';
    submitBtn.classList.add('sent');
    submitBtn.disabled = true;
    setStatus('Thanks — I’ve got your message.', 'ok');
  }

  function resetForm() {
    form.reset();
    submitText.textContent = 'Send enquiry';
    submitBtn.classList.remove('sent');
    submitBtn.disabled = false;
    clearAllErrors();
    setStatus('', '');
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Honeypot — silently drop if a bot filled it
    if (honeypot && honeypot.value) {
      setSent();
      return;
    }

    if (!validate()) {
      setStatus(status.dataset.state === 'error' ? status.textContent : 'Please fix the highlighted fields.', 'error');
      return;
    }

    submitBtn.disabled = true;
    submitText.textContent = 'Sending…';
    setStatus('Sending…', '');

    const services = Array.from(form.querySelectorAll('input[name="services"]:checked')).map((i) => i.value);
    const payload = {
      name: fields.name.value.trim(),
      postcode: fields.postcode.value.trim().toUpperCase(),
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      services,
      _subject: `New quote enquiry — ${fields.name.value.trim()}`,
    };

    const endpoint = form.getAttribute('action') || '';
    const isPlaceholder = !endpoint || /REPLACE_WITH_YOUR_FORM_ID/i.test(endpoint);

    try {
      if (isPlaceholder) {
        // Dev mode — simulate success so the UX is testable before wiring a real endpoint.
        // Swap the form's action="..." for your Formspree URL to enable real submissions.
        await new Promise((r) => setTimeout(r, 600));
        console.info('[quote-form] (placeholder) would submit:', payload);
      } else {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          let body = '';
          try { body = JSON.stringify(await res.json()); } catch (_) {}
          throw new Error(`HTTP ${res.status} ${body}`);
        }
      }

      setSent();
      setTimeout(resetForm, 4000);
    } catch (err) {
      console.error(err);
      submitBtn.disabled = false;
      submitText.textContent = 'Send enquiry';
      setStatus('Sorry — that didn’t go through. Please call or WhatsApp instead.', 'error');
    }
  });
})();
