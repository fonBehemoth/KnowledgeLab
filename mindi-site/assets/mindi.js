(() => {
  // Reveal-on-scroll for blocks marked .home-reveal
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('home-reveal-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -10% 0px' }) : null;
  document.querySelectorAll('.home-reveal').forEach(el => io ? io.observe(el) : el.classList.add('home-reveal-in'));

  // Header dropdowns: open on hover/focus/click, close on Escape or outside click
  const triggers = [...document.querySelectorAll('nav button[aria-haspopup="true"]')];
  const closeAll = except => triggers.forEach(b => {
    if (b === except) return;
    b.setAttribute('aria-expanded', 'false');
    b.nextElementSibling?.classList.remove('is-open');
  });
  triggers.forEach(b => {
    const menu = b.nextElementSibling, wrap = b.parentElement;
    const open = () => { closeAll(b); b.setAttribute('aria-expanded', 'true'); menu.classList.add('is-open'); };
    const close = () => { b.setAttribute('aria-expanded', 'false'); menu.classList.remove('is-open'); };
    b.addEventListener('click', () => (b.getAttribute('aria-expanded') === 'true' ? close() : open()));
    wrap.addEventListener('mouseenter', open);
    wrap.addEventListener('mouseleave', close);
    wrap.addEventListener('focusout', e => { if (!wrap.contains(e.relatedTarget)) close(); });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeAll(); });
  document.addEventListener('click', e => { if (!e.target.closest('nav')) closeAll(); });


  // Mobile menu: a simple panel built from the desktop navigation
  const burger = document.querySelector('button[aria-haspopup="dialog"]');
  if (burger) {
    const panel = document.createElement('div');
    panel.className = 'mindi-mobile-menu'; panel.id = 'mindi-mobile-menu'; panel.hidden = true;
    document.querySelectorAll('nav > div, nav > a').forEach(item => {
      const title = item.querySelector('button')?.firstChild?.textContent || item.textContent;
      const group = document.createElement('div'); group.className = 'mindi-mobile-group';
      const h = document.createElement(item.tagName === 'A' ? 'a' : 'p'); h.textContent = title.trim();
      if (item.tagName === 'A') h.href = item.getAttribute('href') || '#';
      group.append(h);
      item.querySelectorAll('[role="menu"] li').forEach(li => {
        const a = li.querySelector('a'), span = li.querySelector('span');
        if (a) { const x = document.createElement('a'); x.href = a.getAttribute('href'); x.textContent = a.textContent; group.append(x); }
        else if (span) { const x = document.createElement('small'); x.textContent = span.textContent; group.append(x); }
      });
      panel.append(group);
    });
    document.body.append(panel);
    burger.setAttribute('aria-controls', panel.id);
    const setOpen = v => { panel.hidden = !v; burger.setAttribute('aria-expanded', String(v)); burger.setAttribute('aria-label', v ? 'Закрыть меню' : 'Открыть меню'); document.body.style.overflow = v ? 'hidden' : ''; };
    burger.addEventListener('click', () => setOpen(panel.hidden));
    panel.addEventListener('click', e => { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { setOpen(false); burger.focus(); } });
  }

  // Header "Демо" button scrolls to the final call to action
  document.querySelector('button[aria-label="Демо"]')?.addEventListener('click', () =>
    document.getElementById('start')?.scrollIntoView({ behavior: 'smooth' }));

  // Solutions tabs
  const data = JSON.parse(document.getElementById('mindi-tabs')?.textContent || '[]');
  const tabs = [...document.querySelectorAll('#solutions [role="tab"]')];
  const panel = document.querySelector('#solutions [role="tabpanel"]');
  if (!panel) return;
  const img = panel.querySelector('img'), h3 = panel.querySelector('h3'), items = [...panel.querySelectorAll('li')];
  const select = (i, focus) => {
    const d = data[i];
    tabs.forEach((t, n) => { t.setAttribute('aria-selected', String(n === i)); t.tabIndex = n === i ? 0 : -1; });
    panel.id = 'team-panel-' + d.key; panel.setAttribute('aria-labelledby', tabs[i].id);
    img.src = d.img; img.alt = d.label; h3.textContent = d.label;
    items.forEach((li, n) => { const t = li.querySelectorAll('div'); t[1].textContent = d.items[n][0]; t[2].textContent = d.items[n][1]; });
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); select((i + d + tabs.length) % tabs.length, true); }
    });
  });
})();
