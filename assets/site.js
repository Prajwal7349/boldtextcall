// Bold Text & Call: small progressive-enhancement script. Every page works without it.
(() => {
  const w = window, d = document, $ = (s, r = d) => r.querySelector(s), $$ = (s, r = d) => [...r.querySelectorAll(s)];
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
      v.poster = a.dataset.poster || a.getAttribute('href').replace(/\.mp4$/, '-poster.webp'); v.src = a.href; dl.href = a.href;
      // English captions (WebVTT) sit next to each video, off by default: the picture already has burned-in captions (god, BTC-9). Added only for /media/ clips with a .vtt.
      $$('track', v).forEach(x => x.remove());
      if (/^\/media\/.+\.mp4$/.test(a.getAttribute('href'))) { const tr = d.createElement('track'); tr.kind = 'captions'; tr.srclang = 'en'; tr.label = 'English'; tr.src = a.getAttribute('href').replace(/\.mp4$/, '.vtt'); v.appendChild(tr); }
      v.setAttribute('aria-label', a.dataset.title || 'Product demo');
      $('#vd-desc', vd).textContent = (a.dataset.desc ? a.dataset.desc + ' ' : '') + 'Narrated demo. English captions are available from the player.';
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

  // Primary navigation: disclosure buttons (aria-expanded). Click or Enter/Space toggles, ArrowDown opens and
  // moves into the list, Escape closes and returns focus, a click or focus outside closes. Below 1280px the
  // "Menu" button shows the list and the same buttons work as an accordion.
  const nav = $('#primary-nav'), tog = $('.nav-toggle');
  if (nav) {
    const btns = $$('.nav-btn', nav), wide = matchMedia('(min-width: 1280px)');
    // Desktop: a navy scrim below the header while a dropdown is open; clicking it closes the menu (the outside-click handler).
    const scrim = d.createElement('div'); scrim.className = 'nav-scrim'; scrim.hidden = true; scrim.setAttribute('aria-hidden', 'true'); d.body.appendChild(scrim);
    const set = (b, o) => { b.setAttribute('aria-expanded', String(o)); scrim.hidden = !(wide.matches && btns.some(x => x.getAttribute('aria-expanded') === 'true')); };
    const closeAll = keep => btns.forEach(b => { if (b !== keep) set(b, false); });
    const links = b => $$('a', b.nextElementSibling);
    btns.forEach(b => {
      // Desktop with a mouse (pointerType, so touch taps never trigger it): hover opens, leaving closes after a short delay. A click on a menu that hover just
      // opened keeps it open (no flicker); click, keyboard and touch work as before.
      let t = 0, byHover = false;
      const li = b.parentNode;
      li.addEventListener('pointerenter', e => { if (!wide.matches || e.pointerType !== 'mouse') return; clearTimeout(t); if (b.getAttribute('aria-expanded') !== 'true') { closeAll(b); set(b, true); byHover = true; } });
      li.addEventListener('pointerleave', e => { if (!wide.matches || e.pointerType !== 'mouse') return; clearTimeout(t); t = setTimeout(() => { if (!li.contains(d.activeElement) || byHover) { set(b, false); byHover = false; } }, 250); });
      b.addEventListener('click', () => { clearTimeout(t); const o = byHover ? true : b.getAttribute('aria-expanded') !== 'true'; byHover = false; if (wide.matches) closeAll(b); set(b, o); });
      b.addEventListener('keydown', e => { if (e.key === 'ArrowDown') { e.preventDefault(); if (wide.matches) closeAll(b); set(b, true); const l = links(b); if (l[0]) l[0].focus(); } });
      b.parentNode.addEventListener('focusout', e => { if (wide.matches && !b.parentNode.contains(e.relatedTarget)) set(b, false); });
      b.nextElementSibling.addEventListener('keydown', e => {
        const l = links(b), i = l.indexOf(d.activeElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); l[(i + (e.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus(); }
        else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); l[e.key === 'Home' ? 0 : l.length - 1].focus(); }
      });
    });
    nav.addEventListener('keydown', e => {
      if (e.key !== 'Escape') return;
      const li = e.target.closest('.has-drop'), b = li && $('.nav-btn', li);
      if (b && b.getAttribute('aria-expanded') === 'true') { set(b, false); b.focus(); }
      else if (tog && nav.classList.contains('open')) { drawer(false); tog.focus(); }
    });
    d.addEventListener('click', e => { if (wide.matches && !nav.contains(e.target)) closeAll(); });
    // F1: opening moves focus to the first menu item and Tab cycles between the drawer and the Close button.
    const drawer = o => { nav.classList.toggle('open', o); if (tog) { set(tog, o); tog.textContent = o ? 'Close' : 'Menu'; } d.body.classList.toggle('drawer-open', o); if (o) { const f = $('.nav-btn, .nav-list a', nav); if (f) f.focus(); } };
    const focusables = () => [...$$('.nav-list > li > a, .nav-btn, .drop a', nav).filter(el => el.offsetParent !== null), tog];
    d.addEventListener('keydown', e => {
      if (!tog || !nav.classList.contains('open')) return;
      // F2: Escape closes the drawer from anywhere (the Menu button included) unless a sub-menu handled it.
      if (e.key === 'Escape' && !e.defaultPrevented && !nav.contains(e.target)) { drawer(false); tog.focus(); }
      else if (e.key === 'Tab') { const f = focusables(), i = f.indexOf(d.activeElement); if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); } else if (i < 0) { e.preventDefault(); f[0].focus(); } }
    });
    if (tog) tog.addEventListener('click', () => drawer(!nav.classList.contains('open')));
    wide.addEventListener('change', () => { closeAll(); drawer(false); });
  }

  // Home platform showcase: tabs (role=tablist). Without JS the three panels stack with their own headings.
  const tl = $('.showcase .tabs');
  if (tl) {
    const tabs = $$('[role=tab]', tl), panels = tabs.map(t => d.getElementById(t.getAttribute('aria-controls')));
    const pick = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', String(k === i)); t.tabIndex = k === i ? 0 : -1; panels[k].hidden = k !== i; }); if (focus) tabs[i].focus(); };
    panels.forEach((p, k) => { p.setAttribute('role', 'tabpanel'); p.setAttribute('aria-labelledby', tabs[k].id); });
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => pick(i));
      t.addEventListener('keydown', e => { const n = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (n) { e.preventDefault(); pick((i + n + tabs.length) % tabs.length, true); } else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); pick(e.key === 'Home' ? 0 : tabs.length - 1, true); } });
    });
    tl.hidden = false; pick(0);
    // A link to /#calling-capabilities (or any id inside a panel) opens that tab first, then scrolls to it.
    const toHash = () => { const el = location.hash && d.getElementById(decodeURIComponent(location.hash.slice(1))); const k = el ? panels.findIndex(p => p.contains(el)) : -1; if (k >= 0) { pick(k); el.scrollIntoView(); } };
    toHash(); addEventListener('hashchange', toHash);
  }
  // Home industries: pill buttons switch the one open panel (the <details> stay the no-JS fallback and keep their ids).
  const indBox = $('.ind');
  if (indBox) {
    const det = $$(':scope > details', indBox), bar = d.createElement('div');
    bar.className = 'ind-pills'; bar.setAttribute('role', 'group'); bar.setAttribute('aria-label', 'Choose an industry');
    const btns = det.map(x => { const b = d.createElement('button'); b.type = 'button'; b.textContent = $('summary b', x).textContent; b.setAttribute('aria-controls', x.id); b.addEventListener('click', () => { det.forEach(y => { y.open = y === x; }); }); bar.appendChild(b); return b; });
    const sync = () => { if (!det.some(x => x.open)) det[0].open = true; det.forEach((x, k) => btns[k].setAttribute('aria-expanded', String(x.open))); };
    det.forEach(x => x.addEventListener('toggle', sync));
    indBox.before(bar); indBox.classList.add('pilled'); sync();
  }
  // Resources hub: format filter. Without JS every card shows.
  const fl = $('.filters');
  if (fl) {
    const items = $$('#lib > li'), st = $('.filter-status'), fb = $$('button', fl);
    fb.forEach(b => b.addEventListener('click', () => { const k = b.dataset.filter; fb.forEach(x => x.setAttribute('aria-pressed', String(x === b))); let n = 0; items.forEach(li => { li.hidden = k !== 'all' && li.dataset.format !== k; if (!li.hidden) n++; }); if (st) st.textContent = `${n} resources shown`; }));
    fl.hidden = false;
  }
  // Long-form: highlight the current chapter in the table of contents, and a reading-progress bar.
  const lf = $('.longform');
  if (lf) {
    const links = $$('.toc a[href^="#"]'), bar = $('.progress span');
    const heads = links.map(a => d.getElementById(a.getAttribute('href').slice(1))).filter(Boolean);
    const onScroll = () => {
      let cur = 0; heads.forEach((h, i) => { if (h.getBoundingClientRect().top < 140) cur = i; });
      links.forEach(a => a.removeAttribute('aria-current')); links.filter(a => a.getAttribute('href') === '#' + heads[cur].id).forEach(a => a.setAttribute('aria-current', 'true'));
      const r = lf.getBoundingClientRect(), total = r.height - innerHeight; if (bar) bar.style.width = Math.min(100, Math.max(0, -r.top / (total || 1) * 100)) + '%';
    };
    if (heads.length) { addEventListener('scroll', onScroll, { passive: true }); onScroll(); }
  }

  // Print / Save as PDF: show the button, and open every <details> (FAQ, chapters) while printing.
  $$('.print-btn').forEach(b => { b.hidden = false; b.addEventListener('click', () => w.print()); });
  let shut = [];
  addEventListener('beforeprint', () => { shut = $$('details:not([open])'); shut.forEach(x => { x.open = true; }); });
  addEventListener('afterprint', () => { shut.forEach(x => { x.open = false; }); shut = []; });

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

  // Forms: plain Salesforce Web-to-Lead posts. This script only adds friendlier validation, the
  // SMS-consent phone rule and reCAPTCHA; without it the browser's own validation applies and the form still posts.
  $$('form[data-w2l]').forEach(f => {
    f.noValidate = true;
    const st = $('.status', f), el = k => $(`[data-v=${k}]`, f);
    const msg = $('textarea', f), cnt = $('[data-count]', f);
    if (msg && cnt) msg.addEventListener('input', () => { cnt.textContent = `${msg.value.length.toLocaleString('en-US')} / 5,000`; });
    // reCAPTCHA (Web-to-Lead spam filter): load Google's script only once a real site key is set.
    const cap = $('.g-recaptcha', f), cs = $('[data-captcha-settings]', f);
    const capOn = !!cap && !/^TODO/.test(cap.dataset.sitekey);
    if (capOn) {
      cap.hidden = false;
      if (!$('script[data-recaptcha]')) { const sc = d.createElement('script'); sc.src = 'https://www.google.com/recaptcha/api.js'; sc.async = true; sc.dataset.recaptcha = ''; d.head.appendChild(sc); }
      // Salesforce's snippet refreshes this timestamp every half second; done here because the CSP blocks inline scripts.
      setInterval(() => { try { const o = JSON.parse(cs.value); o.ts = JSON.stringify(Date.now()); cs.value = JSON.stringify(o); } catch (x) {} }, 500);
    }
    f.addEventListener('submit', e => {
      $$('.err', f).forEach(x => x.remove()); $$('[aria-invalid]', f).forEach(x => x.removeAttribute('aria-invalid'));
      const val = k => { const x = el(k); return x ? (x.type === 'checkbox' ? x.checked : x.value.trim()) : undefined; };
      if (val('hp')) { e.preventDefault(); return; }
      const errs = [], sms = val('sms'), digits = (val('phone') || '').replace(/\D/g, '');
      const add = (k, m) => errs.push([el(k), m]);
      if (el('first') && !val('first')) add('first', 'Please enter your first name.');
      if (el('last') && !val('last')) add('last', 'Please enter your last name.');
      if (el('email') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val('email'))) add('email', val('email') ? 'Please enter a valid email address.' : 'Please enter your email.');
      if (el('company') && !val('company')) add('company', 'Please enter your company.');
      const phoneNeeded = el('phone') && (el('phone').required || sms);
      if (val('phone') && (digits.length < 7 || digits.length > 15)) add('phone', 'Enter a phone number with 7 to 15 digits.');
      else if (phoneNeeded && !val('phone')) add('phone', sms ? 'A phone number is required if you want text messages.' : 'Enter your phone number.');
      if (el('privacy') && !val('privacy')) add('privacy', 'Please agree so we can respond.');
      errs.forEach(([x, m]) => { x.setAttribute('aria-invalid', 'true'); const p = d.createElement('p'); p.className = 'err'; p.id = x.id + '-err'; p.textContent = m; (x.closest('.field') || x.parentNode).appendChild(p); if (!(x.getAttribute('aria-describedby') || '').includes(p.id)) x.setAttribute('aria-describedby', [x.getAttribute('aria-describedby'), p.id].filter(Boolean).join(' ')); });
      if (errs.length) { e.preventDefault(); errs[0][0].focus(); return; }
      if (capOn && !(w.grecaptcha && w.grecaptcha.getResponse && w.grecaptcha.getResponse())) {
        e.preventDefault(); st.hidden = false; st.className = 'status bad'; st.textContent = 'Please tick "I\'m not a robot" before sending.'; st.focus(); return;
      }
      const btn = $('[type=submit]', f); btn.disabled = true; btn.textContent = 'Sending...';
    });
  });
  // Trailing-slash forms land on the 404 page on GitHub Pages; send them to the clean URL.
  if (location.pathname.length > 1 && location.pathname.endsWith('/')) location.replace(location.pathname.replace(/\/+$/, '') + location.search + location.hash);

  // Home hero animation starts as soon as this script runs (muted, looping). Pause button for WCAG 2.2.2; reduced motion: stays paused.
  const hv = $('.hero-video video'), hb = $('.hero-video .pp');
  if (hv && hb) {
    const sync = () => { const p = hv.paused; hb.textContent = p ? 'Play' : 'Pause'; hb.setAttribute('aria-label', p ? 'Play the animation' : 'Pause the animation'); };
    hv.muted = true; if (!matchMedia('(prefers-reduced-motion: reduce)').matches) hv.play().catch(() => {});
    hb.hidden = false; sync();
    hb.addEventListener('click', () => { if (hv.paused) hv.play().catch(() => {}); else hv.pause(); });
    hv.addEventListener('play', sync); hv.addEventListener('pause', sync);
  }

})();
