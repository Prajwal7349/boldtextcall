// Bold Text & Call: small progressive-enhancement script. Every page works without it.
(() => {
  const d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
  d.documentElement.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Video demos: links to the MP4 open in a dialog player.
  const vd = $('#video-dialog');
  if (vd && vd.showModal) {
    const v = $('video', vd), t = $('h2', vd), dl = $('.dlink a', vd);
    d.addEventListener('click', e => {
      const a = e.target.closest('a[data-video]');
      if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      t.textContent = a.dataset.title || 'Product demo';
      v.poster = a.dataset.poster || ''; v.src = a.href; dl.href = a.href;
      v.setAttribute('aria-label', a.dataset.title || 'Product demo');
      vd.showModal(); v.play().catch(() => {});
    });
    vd.addEventListener('close', () => { v.pause(); v.removeAttribute('src'); v.load(); });
  }
  // Booking calendar dialog.
  const bd = $('#book-dialog');
  if (bd && bd.showModal) d.addEventListener('click', e => {
    const a = e.target.closest('a[data-book]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    const f = $('iframe', bd); if (!f.src) f.src = f.dataset.src;
    bd.showModal();
  });
  $$('dialog .x').forEach(b => b.addEventListener('click', () => b.closest('dialog').close()));
  $$('dialog').forEach(g => g.addEventListener('click', e => { if (e.target === g) g.close(); }));

  // Hero animation: the poster image loads first; the video loads only when the visitor asks for it.
  const hp = $('a[data-hero]');
  if (hp) hp.addEventListener('click', e => {
    e.preventDefault();
    const v = d.createElement('video');
    Object.assign(v, { src: hp.href, muted: true, loop: true, playsInline: true, controls: true, poster: hp.dataset.poster });
    v.setAttribute('aria-label', hp.dataset.label); v.setAttribute('width', '1280'); v.setAttribute('height', '720');
    hp.parentNode.replaceChildren(v); v.play().catch(() => {}); v.focus();
  });

  // Announcement bar.
  const an = $('#announce');
  if (an) {
    if (sessionStorage.getItem('btc-announce') === 'x') an.hidden = true;
    const b = $('button', an); b.hidden = false;
    b.addEventListener('click', () => { an.hidden = true; sessionStorage.setItem('btc-announce', 'x'); });
  }

  // Products menu: close on outside click or Escape.
  $$('details.products, details.menu').forEach(m => {
    d.addEventListener('click', e => { if (m.open && !m.contains(e.target)) m.open = false; });
    m.addEventListener('keydown', e => { if (e.key === 'Escape' && m.open) { m.open = false; $('summary', m).focus(); } });
  });

  // Open a <details> when the address points at it (e.g. /#compare).
  const openHash = () => { const el = location.hash && d.getElementById(decodeURIComponent(location.hash.slice(1))); if (el && el.tagName === 'DETAILS') el.open = true; };
  openHash(); addEventListener('hashchange', openHash);

  // Pricing tabs.
  $$('[data-tabs]').forEach(w => {
    const tabs = $$('[role=tab]', w), panels = tabs.map(t => d.getElementById(t.getAttribute('aria-controls')));
    w.hidden = false;
    const pick = (i, focus) => {
      tabs.forEach((t, j) => { const on = i === j; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panels[j].hidden = !on; });
      if (focus) tabs[i].focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => {
        const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (k) { e.preventDefault(); pick((i + k + tabs.length) % tabs.length, true); }
        if (e.key === 'Home') { e.preventDefault(); pick(0, true); } if (e.key === 'End') { e.preventDefault(); pick(tabs.length - 1, true); }
      });
    });
    pick(0);
  });
  // Billing period toggle.
  $$('[data-billing]').forEach(g => {
    g.hidden = false;
    $$('button', g).forEach(b => b.addEventListener('click', () => {
      $$('button', g).forEach(x => x.setAttribute('aria-pressed', x === b));
      const m = b.dataset.period === 'monthly';
      $$('[data-monthly]').forEach(p => { p.querySelector('.amt').textContent = m ? p.dataset.monthly : p.dataset.annual; });
      $$('[data-billed]').forEach(p => { p.textContent = m ? p.dataset.billedMonthly : p.dataset.billed; });
    }));
  });

  // Estimators. Figures match the live pricing page.
  const money = (n, f = 0) => '$' + n.toLocaleString('en-US', { minimumFractionDigits: f, maximumFractionDigits: f });
  const seg = (fs, cb) => { $$('button', fs).forEach(b => b.addEventListener('click', () => { $$('button', fs).forEach(x => x.setAttribute('aria-pressed', x === b)); cb(); })); };
  const te = $('#est-texting');
  if (te) {
    const r = $('input', te), lab = $('label span', te), fs = $('fieldset', te);
    const lv = { Low: [10, 1], Expected: [25, 1.3], High: [50, 1.5] };
    const upd = () => {
      const u = +r.value, k = $('[aria-pressed=true]', fs).dataset.v, [t, s] = lv[k], c = Math.round(u * t * 21 * s);
      lab.textContent = u; r.setAttribute('aria-valuetext', `${u} users texting`);
      $('[data-o=credits]', te).textContent = c.toLocaleString('en-US'); $('[data-o=cost]', te).textContent = money(c * 0.02, 2);
    };
    r.addEventListener('input', upd); seg(fs, upd); $$('.seg button', te).forEach(b => b.type = 'button'); fs.disabled = false; r.disabled = false;
  }
  const ce = $('#est-calling');
  if (ce) {
    const r = $('input', ce), lab = $('label span', ce), fs = $('fieldset', ce), lv = { Light: 30, Typical: 60, Heavy: 120 };
    const upd = () => {
      const u = +r.value, m = u * lv[$('[aria-pressed=true]', fs).dataset.v] * 21, pool = u * 2500, w = m <= pool;
      lab.textContent = u; r.setAttribute('aria-valuetext', `${u} reps calling`);
      $('[data-o=annual]', ce).textContent = money(u * 44); $('[data-o=monthly]', ce).textContent = money(u * 54);
      $('[data-o=minutes]', ce).textContent = m.toLocaleString('en-US'); $('[data-o=pool]', ce).textContent = pool.toLocaleString('en-US');
      const wi = $('[data-o=within]', ce); wi.className = w ? 'within' : 'over';
      wi.textContent = w ? "You're within your team's fair-use calling pool. No extra charges for these minutes." : "You would go past your team's fair-use pool. Minutes past the pool are billed at standard per-minute rates (not listed here; ask us). Talk to us about a whole-org plan.";
    };
    r.addEventListener('input', upd); seg(fs, upd); fs.disabled = false; r.disabled = false;
  }

  // Forms: post to the site's existing endpoints (same origin) with their one-time token.
  const MAIL = 'sales@boldercrm.com';
  $$('form[data-api]').forEach(f => {
    const api = f.dataset.api, st = $('.status', f), btn = $('[type=submit]', f);
    let token = null;
    fetch(api + '/challenge', { credentials: 'same-origin' }).then(r => r.ok ? r.json() : null).then(j => { token = j && j.token; }).catch(() => {});
    const msg = $('textarea', f), cnt = $('[data-count]', f);
    if (msg && cnt) msg.addEventListener('input', () => { cnt.textContent = `${msg.value.length.toLocaleString('en-US')} / 5,000`; });
    const show = (ok, html) => { st.hidden = false; st.className = 'status ' + (ok ? 'ok' : 'bad'); st.innerHTML = html; st.focus(); };
    f.addEventListener('submit', async e => {
      e.preventDefault();
      $$('.err', f).forEach(x => x.remove()); $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
      const v = n => (f.elements[n] ? (f.elements[n].type === 'checkbox' ? f.elements[n].checked : f.elements[n].value.trim()) : undefined);
      const errs = {}, sms = v('smsConsent'), digits = (v('phone') || '').replace(/\D/g, '');
      if (!v('name')) errs.name = 'Please enter your name.';
      if (f.elements.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v('email'))) errs.email = v('email') ? 'Please enter a valid email address.' : 'Please enter your email.';
      if (f.elements.company && !v('company')) errs.company = 'Please enter your company.';
      const phoneNeeded = f.elements.phone && (f.elements.phone.required || sms);
      if (v('phone') && (digits.length < 7 || digits.length > 15)) errs.phone = 'Enter a phone number with 7 to 15 digits.';
      else if (phoneNeeded && !v('phone')) errs.phone = sms ? 'A phone number is required if you want text messages.' : 'Enter your phone number.';
      if (f.elements.privacyAccepted && !v('privacyAccepted')) errs.privacyAccepted = 'Please agree so we can respond.';
      const keys = Object.keys(errs);
      keys.forEach(k => { const el = f.elements[k]; el.setAttribute('aria-invalid', 'true'); const p = d.createElement('p'); p.className = 'err'; p.id = el.id + '-err'; p.textContent = errs[k]; (el.closest('.field') || el.parentNode).appendChild(p); el.setAttribute('aria-describedby', [el.getAttribute('aria-describedby'), p.id].filter(Boolean).join(' ')); });
      if (keys.length) { f.elements[keys[0]].focus(); return; }
      if (!token) { show(false, `The form could not be prepared. Please email us at <a href="mailto:${MAIL}">${MAIL}</a>.`); return; }
      const data = {}; [...f.elements].forEach(el => { if (el.name) data[el.name] = el.type === 'checkbox' ? el.checked : el.value.trim(); });
      if (data.message !== undefined) data.message = f.elements.message.value;
      data.token = token; btn.disabled = true; btn.textContent = 'Sending...';
      try {
        const r = await fetch(api, { method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.accepted === true) { f.reset(); show(true, f.dataset.ok); }
        else if (r.status === 409 || r.status === 502) show(false, `We are not sure your inquiry went through. To avoid a duplicate, please do not resend this form. Email us at <a href="mailto:${MAIL}">${MAIL}</a> instead.`);
        else show(false, `${j.error ? String(j.error).replace(/</g, '&lt;') : 'Something went wrong sending your inquiry.'} You can also email us at <a href="mailto:${MAIL}">${MAIL}</a>.`);
      } catch { show(false, `We are not sure your inquiry went through. Email us at <a href="mailto:${MAIL}">${MAIL}</a> instead.`); }
      finally { btn.disabled = false; btn.textContent = btn.dataset.label; }
    });
  });

  // Live chat widget (third party): load only after the visitor interacts, to keep the first load fast.
  const chat = d.body.dataset.chat;
  if (chat) {
    const go = () => { ['pointerdown', 'keydown', 'scroll'].forEach(ev => removeEventListener(ev, go)); const s = d.createElement('script'); s.src = chat; s.defer = true; s.crossOrigin = 'anonymous'; d.body.appendChild(s); };
    ['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, go, { once: true, passive: true }));
  }
})();
