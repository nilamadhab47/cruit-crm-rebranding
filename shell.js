/* Cruit CRM redesign · shared shell injector
   Each screen calls Shell.mount({ active, crumb, action })
   Provides:
     - sidebar (with the right active item)
     - topbar
     - URL-param + postMessage theme/accent/font sync
     - floating controls panel on standalone pages (so you can switch live)
     - dynamic <link> for the extra "futuristic" + "editorial" fonts
*/
(function () {

  /* ---------- inject the extra fonts (Space Grotesk, Space Mono, Instrument Serif) ----------
     Existing screens already <link> the original 8 fonts. We add the 3 new ones here so
     we don't have to edit 19 files. Browsers handle dynamic font-face loading just fine. */
  function injectExtraFonts() {
    if (document.getElementById('cruit-extra-fonts')) return;
    const link = document.createElement('link');
    link.id = 'cruit-extra-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&family=Instrument+Serif:ital@0;1&display=swap';
    document.head.appendChild(link);
  }
  injectExtraFonts();

  /* ---------- icons ---------- */
  const ICONS = {
    grid:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg>',
    users:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    bag:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>',
    link:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    intro:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>',
    leads:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="12" x2="2" y2="12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/></svg>',
    trophy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    star:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    heart:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>',
    cart:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>',
    file:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>',
    chart:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>',
    pulse:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>',
    bell:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>',
    cog:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>',
    sun:    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><path d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>',
    moon:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>',
    home:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
  };

  const NAV = [
    { group: 'Main', items: [
      { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'grid' },
      { id: 'employees', label: 'Employees', href: 'employees.html', icon: 'users', count: '64' },
      { id: 'jobs-ats', label: 'ATS jobs', href: 'jobs-ats.html', icon: 'bag' },
      { id: 'jobs-referable', label: 'Referable jobs', href: 'jobs-referable.html', icon: 'bag' },
      { id: 'referrals', label: 'Referrals', href: 'referrals.html', icon: 'link', count: '87' },
      { id: 'introductions', label: 'Introductions', href: 'introductions.html', icon: 'intro', count: '24' },
      { id: 'leads', label: 'Leads', href: 'leads.html', icon: 'leads' },
    ]},
    { group: 'Engagement', items: [
      { id: 'challenges', label: 'Challenges', href: 'challenges.html', icon: 'trophy' },
      { id: 'missions', label: 'Missions', href: 'missions.html', icon: 'target' },
      { id: 'leaderboard', label: 'Leaderboard', href: 'leaderboard.html', icon: 'star' },
      { id: 'recognition', label: 'Recognition', href: 'recognition.html', icon: 'heart' },
      { id: 'store', label: 'Store', href: 'store.html', icon: 'cart' },
      { id: 'content', label: 'Content', href: 'content.html', icon: 'file' },
      { id: 'analytics', label: 'Analytics', href: 'analytics.html', icon: 'chart' },
      { id: 'activity', label: 'Activity', href: 'activity.html', icon: 'pulse' },
    ]},
    { group: 'System', items: [
      { id: 'notifications', label: 'Notifications', href: 'notifications.html', icon: 'bell' },
      { id: 'settings', label: 'Settings', href: 'settings.html', icon: 'cog' },
    ]},
  ];

  const ACCENTS = ['purple', 'blue', 'coral', 'teal'];
  const FONTS   = [
    { id: 'option-a', label: 'A', name: 'Modern' },
    { id: 'option-b', label: 'B', name: 'Engineered' },
    { id: 'option-c', label: 'C', name: 'Soft' },
    { id: 'option-d', label: 'D', name: 'Futuristic' },
    { id: 'option-e', label: 'E', name: 'Editorial' },
  ];

  /* ---------- state ---------- */
  function readState() {
    const url = new URL(window.location.href);
    const ls  = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
    const accent = url.searchParams.get('accent') || ls('cruit-accent', 'purple');
    const theme  = url.searchParams.get('theme')  || ls('cruit-theme', 'light');
    const font   = url.searchParams.get('font')   || ls('cruit-font', 'option-a');
    return { accent, theme, font };
  }
  function writeState(s) {
    try {
      localStorage.setItem('cruit-accent', s.accent);
      localStorage.setItem('cruit-theme', s.theme);
      localStorage.setItem('cruit-font', s.font);
    } catch {}
    const url = new URL(window.location.href);
    url.searchParams.set('accent', s.accent);
    url.searchParams.set('theme', s.theme);
    url.searchParams.set('font', s.font);
    history.replaceState(null, '', url.toString());
  }
  function applyState(s) {
    const html = document.documentElement;
    html.dataset.theme  = s.theme;
    html.dataset.accent = s.accent;
    html.dataset.font   = s.font;
  }

  /* ---------- sidebar / topbar markup ---------- */
  function buildSidebar(active) {
    let html = `
      <div class="brand">
        <div class="brand-mark">C</div>
        <div class="brand-text"><b>cruit.</b><span>admin · CRM</span></div>
      </div>
    `;
    NAV.forEach(g => {
      html += `<div class="nav-group"><span class="nav-group-label">${g.group}</span>`;
      g.items.forEach(it => {
        const isActive = (active === it.id) || (active === 'challenge-detail' && it.id === 'challenges') || (active === 'empty-state' && it.id === 'settings');
        const cls = 'nav-item' + (isActive ? ' active' : '');
        const cnt = it.count ? `<span class="count">${it.count}</span>` : '';
        html += `<a class="${cls}" href="${it.href}${window.location.search}"><span class="ico" aria-hidden="true">${ICONS[it.icon] || ICONS.grid}</span>${it.label}${cnt}</a>`;
      });
      html += `</div>`;
    });
    html += `
      <a href="../index.html${window.location.search}" class="nav-item" style="margin-top:auto">
        <span class="ico" aria-hidden="true">${ICONS.home}</span>Back to gallery
      </a>
      <div class="cmdk-hint">
        <span style="width:14px;height:14px;display:inline-grid;place-items:center;color:var(--text-muted)">${ICONS.search}</span>
        Search anything <kbd>⌘K</kbd>
      </div>
    `;
    return html;
  }

  function buildTopbar(opts) {
    const crumb = opts.crumb || opts.title || '';
    const action = opts.action || '';
    const notifCount = (opts.notifications == null) ? 3 : opts.notifications;
    const badge = notifCount > 0
      ? `<span class="bell-badge">${notifCount > 9 ? '9+' : notifCount}</span><span class="bell-ring" aria-hidden="true"></span>`
      : '';
    return `
      <div class="crumb"><b>${crumb}</b></div>
      <div class="topbar-spacer"></div>
      ${action}
      <button class="cmdk-search" aria-label="Search anything">
        <span class="cs-icon" aria-hidden="true">${ICONS.search}</span>
        <span class="cs-text">Search anything<span class="cs-cursor"></span></span>
        <span class="cs-kbd"><kbd>⌘</kbd><kbd>K</kbd></span>
      </button>
      <button class="bell-btn ${notifCount > 0 ? 'has-notifs' : ''}" aria-label="${notifCount} notifications">
        <span class="bell-ico" aria-hidden="true">${ICONS.bell}</span>
        ${badge}
      </button>
      <button class="user-chip" aria-label="Admin Cruit">
        <span class="uc-avatar">AC</span>
        <span class="uc-status" aria-label="Online"></span>
      </button>
    `;
  }

  /* ---------- floating controls (only on standalone pages) ---------- */
  function buildControls(state) {
    const wrap = document.createElement('div');
    wrap.id = 'cruit-controls';
    wrap.innerHTML = `
      <style>
        #cruit-controls {
          position: fixed;
          bottom: 18px;
          right: 18px;
          z-index: 1000;
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 6px 8px;
          background: var(--surface-glass);
          border: 1px solid var(--border);
          border-radius: 999px;
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          box-shadow: var(--shadow-lg);
          font-family: var(--font-body);
        }
        #cruit-controls .group { display: flex; align-items: center; gap: 4px; padding: 0 6px; border-right: 1px solid var(--border); }
        #cruit-controls .group:last-child { border-right: none; }
        #cruit-controls .group-label { font-size: 10px; color: var(--text-muted); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; padding-right: 4px; }
        #cruit-controls .sw {
          width: 20px; height: 20px; border-radius: 50%;
          cursor: pointer; border: 2px solid transparent;
          transition: transform 120ms, border-color 120ms;
        }
        #cruit-controls .sw:hover { transform: scale(1.1); }
        #cruit-controls .sw.active { border-color: var(--text-primary); }
        #cruit-controls .sw.purple { background: linear-gradient(135deg, hsl(262 83% 65%), hsl(262 83% 50%)); }
        #cruit-controls .sw.blue   { background: linear-gradient(135deg, hsl(220 85% 65%), hsl(220 85% 50%)); }
        #cruit-controls .sw.coral  { background: linear-gradient(135deg, hsl(12 85% 67%), hsl(12 85% 53%)); }
        #cruit-controls .sw.teal   { background: linear-gradient(135deg, hsl(172 70% 50%), hsl(172 70% 36%)); }
        #cruit-controls .fb {
          width: 24px; height: 24px;
          border-radius: 50%;
          font-family: var(--font-display);
          font-weight: 700; font-size: 11px;
          color: var(--text-secondary);
          cursor: pointer;
          background: transparent;
          border: none;
          transition: background 120ms, color 120ms;
        }
        #cruit-controls .fb:hover { background: var(--surface-2); color: var(--text-primary); }
        #cruit-controls .fb.active { background: var(--accent); color: var(--accent-foreground); }
        #cruit-controls .tg {
          width: 28px; height: 28px;
          border-radius: 50%;
          display: grid; place-items: center;
          color: var(--text-muted);
          cursor: pointer;
          transition: background 120ms, color 120ms;
        }
        #cruit-controls .tg:hover { background: var(--surface-2); color: var(--text-primary); }
        #cruit-controls .tg.active { background: var(--accent-soft); color: var(--accent); }
        #cruit-controls .tg svg { width: 14px; height: 14px; }
        @media (max-width: 700px) {
          #cruit-controls { bottom: 12px; right: 12px; padding: 4px 6px; gap: 4px; }
          #cruit-controls .group-label { display: none; }
        }
      </style>
      <div class="group">
        <span class="group-label">Accent</span>
        ${ACCENTS.map(a => `<button class="sw ${a} ${a===state.accent?'active':''}" data-accent="${a}" aria-label="${a}"></button>`).join('')}
      </div>
      <div class="group">
        <span class="group-label">Font</span>
        ${FONTS.map(f => `<button class="fb ${f.id===state.font?'active':''}" data-font="${f.id}" aria-label="${f.name}" title="${f.name}">${f.label}</button>`).join('')}
      </div>
      <div class="group">
        <button class="tg ${state.theme==='light'?'active':''}" data-theme="light" aria-label="Light">${ICONS.sun}</button>
        <button class="tg ${state.theme==='dark'?'active':''}" data-theme="dark" aria-label="Dark">${ICONS.moon}</button>
      </div>
    `;
    document.body.appendChild(wrap);

    wrap.querySelectorAll('[data-accent]').forEach(btn => btn.addEventListener('click', () => {
      currentState.accent = btn.dataset.accent;
      applyState(currentState); writeState(currentState); refreshControls(); updateLinks();
    }));
    wrap.querySelectorAll('[data-font]').forEach(btn => btn.addEventListener('click', () => {
      currentState.font = btn.dataset.font;
      applyState(currentState); writeState(currentState); refreshControls(); updateLinks();
    }));
    wrap.querySelectorAll('[data-theme]').forEach(btn => btn.addEventListener('click', () => {
      currentState.theme = btn.dataset.theme;
      applyState(currentState); writeState(currentState); refreshControls(); updateLinks();
    }));
  }

  function refreshControls() {
    const wrap = document.getElementById('cruit-controls'); if (!wrap) return;
    wrap.querySelectorAll('[data-accent]').forEach(b => b.classList.toggle('active', b.dataset.accent === currentState.accent));
    wrap.querySelectorAll('[data-font]').forEach(b => b.classList.toggle('active', b.dataset.font === currentState.font));
    wrap.querySelectorAll('[data-theme]').forEach(b => b.classList.toggle('active', b.dataset.theme === currentState.theme));
  }

  function updateLinks() {
    const q = `?theme=${currentState.theme}&accent=${currentState.accent}&font=${currentState.font}`;
    /* match any link to an .html file, even if it already has ?query or #hash */
    document.querySelectorAll('a[href]').forEach(a => {
      const raw = a.getAttribute('href');
      if (!raw || /^(?:https?:|mailto:|tel:|#)/i.test(raw)) return;
      const base = raw.split('?')[0].split('#')[0];
      if (!/\.html$/i.test(base)) return;
      try { a.setAttribute('href', base + q); } catch {}
    });
  }

  let currentState = readState();

  const Shell = {
    mount(opts = {}) {
      const active = opts.active || 'dashboard';

      currentState = readState();
      applyState(currentState);

      const sb = document.querySelector('aside.sidebar');
      if (sb) sb.innerHTML = buildSidebar(active);

      const tb = document.querySelector('header.topbar');
      if (tb) tb.innerHTML = buildTopbar(opts);

      /* scroll-based topbar crumb fade-in — hides duplicate of page H1 at top */
      if (tb) {
        const onScroll = () => {
          const scrolled = (window.scrollY || document.documentElement.scrollTop || 0) > 56;
          tb.classList.toggle('scrolled', scrolled);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
      }

      /* listen for gallery broadcasts */
      window.addEventListener('message', (e) => {
        if (e.data && e.data.type === 'theme') {
          currentState = {
            theme: e.data.theme || currentState.theme,
            accent: e.data.accent || currentState.accent,
            font: e.data.font || currentState.font || 'option-a',
          };
          applyState(currentState);
          refreshControls();
        }
      });

      /* show floating controls only on the standalone page (not when iframed in gallery) */
      const isIframed = window.parent !== window;
      if (!isIframed) {
        buildControls(currentState);
        writeState(currentState);
        updateLinks();
      }
    },
    icon(name) { return ICONS[name] || ''; },
  };

  window.Shell = Shell;
  window.ICONS = ICONS;
})();
