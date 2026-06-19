/* Cruit CRM v2 · Enhanced shell injector
   Features:
   - Collapsible sidebar (icon-only default, expand on toggle)
   - AI Command Palette (Cmd+K)
   - Copilot sidebar panel
   - Time-based greeting
   - Theme/accent/font sync via URL params + localStorage + postMessage
   - Floating controls on standalone pages
*/
(function () {

  /* ---------- inject extra fonts ---------- */
  function injectExtraFonts() {
    if (document.getElementById('cruit-extra-fonts')) return;
    const link = document.createElement('link');
    link.id = 'cruit-extra-fonts';
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&family=Instrument+Serif:ital@0;1&display=swap';
    document.head.appendChild(link);
  }
  injectExtraFonts();

  /* ---------- inject favicon (so every screen gets it without manual <link> tags) ---------- */
  function injectFavicon() {
    if (document.querySelector('link[rel="icon"][data-cruit-favicon]')) return;
    const link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = '../../assets/favicon.svg';
    link.setAttribute('data-cruit-favicon', '');
    document.head.appendChild(link);
    const apple = document.createElement('link');
    apple.rel = 'apple-touch-icon';
    apple.href = '../../assets/favicon.svg';
    document.head.appendChild(apple);
    const themeColor = document.createElement('meta');
    themeColor.name = 'theme-color';
    themeColor.content = '#5521B5';
    document.head.appendChild(themeColor);
  }
  injectFavicon();

  /* ---------- inject tour.js if not already loaded ---------- */
  function injectTour() {
    if (window.CruitTour || document.getElementById('cruit-tour-script')) return;
    const s = document.createElement('script');
    s.id = 'cruit-tour-script';
    // Resolve relative to shell.js so subpages still work
    const shellScript = document.currentScript || Array.from(document.scripts).find(x => /shell\.js(\?|$)/.test(x.src));
    const base = shellScript ? shellScript.src.replace(/shell\.js.*$/, '') : '';
    s.src = base + 'tour.js';
    document.head.appendChild(s);
  }
  injectTour();

  /* ---------- SVG constants ---------- */
  const AI_SPARKLE = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2L13.09 8.26L18 6L14.74 10.91L21 12L14.74 13.09L18 18L13.09 15.74L12 22L10.91 15.74L6 18L9.26 13.09L3 12L9.26 10.91L6 6L10.91 8.26L12 2Z" fill="currentColor" opacity="0.9"/></svg>';

  /* Cruit brandmark — paths from assets/cruit-mark.svg, set to currentColor so it inherits theme */
  const CRUIT_MARK = '<svg viewBox="0 0 70 70" fill="none" xmlns="http://www.w3.org/2000/svg" aria-label="Cruit"><path d="M52.4025 19.8436L59.6945 13.5311C59.923 13.3334 60.1082 13.0909 60.2387 12.8185C60.3692 12.5461 60.4422 12.2497 60.4531 11.9478C60.4641 11.646 60.4127 11.3451 60.3022 11.064C60.1917 10.7829 60.0245 10.5275 59.8109 10.3139L59.7486 10.2515C58.5611 9.06354 57.2906 7.96156 55.9467 6.95395C55.7047 6.7716 55.4277 6.64105 55.1331 6.57046C54.8384 6.49987 54.5323 6.49075 54.234 6.54365C53.9357 6.59656 53.6514 6.71037 53.399 6.87799C53.1466 7.0456 52.9314 7.26342 52.7669 7.51787L47.5475 15.6302C47.2519 16.0853 47.1358 16.634 47.2218 17.1698C47.3079 17.7056 47.5898 18.1904 48.0131 18.5301C48.5156 18.9282 48.9991 19.348 49.4637 19.7896C49.8596 20.1616 50.3796 20.3731 50.9227 20.3831C51.4658 20.3931 51.9932 20.2008 52.4025 19.8436Z" fill="currentColor"/><path d="M49.4525 50.22C48.9907 50.6606 48.5067 51.0804 48.0005 51.4794C47.5773 51.8191 47.2952 52.3038 47.209 52.8395C47.1227 53.3753 47.2384 53.924 47.5336 54.3794L52.7473 62.4944C52.9118 62.7499 53.1273 62.9686 53.3803 63.1368C53.6332 63.3051 53.9182 63.4194 54.2173 63.4724C54.5165 63.5255 54.8234 63.5162 55.1188 63.4452C55.4142 63.3742 55.6917 63.243 55.9341 63.0597C57.2843 62.0479 58.5608 60.9413 59.754 59.7483L59.7997 59.7026C60.0131 59.4889 60.1803 59.2336 60.2908 58.9526C60.4013 58.6716 60.4527 58.3708 60.4419 58.069C60.4312 57.7672 60.3584 57.4708 60.2281 57.1984C60.0978 56.9259 59.9128 56.6832 59.6847 56.4854L52.3968 50.1687C51.9874 49.8099 51.4591 49.6163 50.9148 49.6258C50.3704 49.6353 49.8492 49.8471 49.4525 50.22Z" fill="currentColor"/><path d="M64.8126 21.4786L56.0352 25.4814C55.541 25.7062 55.1479 26.1064 54.9321 26.6046C54.7163 27.1028 54.6932 27.6634 54.8672 28.1776C55.0741 28.778 55.2538 29.3895 55.4062 30.0121C55.5392 30.5413 55.864 31.0022 56.3177 31.3053C56.7714 31.6085 57.3216 31.7322 57.8614 31.6526L67.3938 30.285C67.6927 30.2418 67.9796 30.1376 68.2365 29.979C68.4935 29.8203 68.7151 29.6105 68.8877 29.3626C69.0602 29.1147 69.1799 28.8341 69.2395 28.538C69.299 28.2419 69.2971 27.9367 69.2338 27.6414C68.8765 25.9655 68.3958 24.3182 67.7956 22.7131C67.69 22.4291 67.5269 22.1699 67.3166 21.9518C67.1063 21.7337 66.8532 21.5614 66.5732 21.4455C66.2933 21.3296 65.9924 21.2728 65.6895 21.2785C65.3865 21.2842 65.088 21.3523 64.8126 21.4786Z" fill="currentColor"/><path d="M55.3965 40.0018C55.2441 40.6239 55.064 41.2363 54.8575 41.8348C54.683 42.35 54.7063 42.9116 54.9229 43.4105C55.1396 43.9093 55.5341 44.3098 56.0297 44.5339L64.8029 48.5422C65.0779 48.6678 65.3759 48.7355 65.6782 48.7409C65.9805 48.7463 66.2807 48.6894 66.56 48.5737C66.8394 48.458 67.0919 48.286 67.3019 48.0684C67.5118 47.8509 67.6747 47.5924 67.7804 47.3091C68.3834 45.705 68.8655 44.0581 69.2227 42.3821C69.2863 42.0869 69.2884 41.7818 69.2292 41.4857C69.1699 41.1897 69.0504 40.9089 68.8782 40.6609C68.7059 40.4129 68.4845 40.203 68.2278 40.044C67.971 39.8851 67.6843 39.7807 67.3855 39.7371L57.8544 38.3641C57.3147 38.2842 56.7644 38.4075 56.3104 38.71C55.8563 39.0126 55.5306 39.4729 55.3965 40.0018Z" fill="currentColor"/><path d="M35.0003 69.9998C21.58 69.9998 9.31384 62.4985 2.99441 49.4786C2.66608 48.8034 2.37785 48.1095 2.13123 47.4003C-2.6073 33.7182 0.762318 19.7395 10.2532 10.2514C13.4957 6.99113 17.3526 4.40627 21.6006 2.64636C25.8486 0.886458 30.4035 -0.0135514 35.0017 -0.00159133C37.5271 -0.00257089 40.0453 0.268713 42.5126 0.807561C42.8083 0.871549 43.0877 0.99572 43.3333 1.17234C43.579 1.34897 43.7856 1.57426 43.9404 1.8342C44.0952 2.09415 44.1948 2.38316 44.2331 2.68328C44.2714 2.98339 44.2474 3.28816 44.1628 3.57863L41.4735 12.8118C41.3231 13.3374 40.9828 13.7882 40.5185 14.0768C40.0543 14.3654 39.4993 14.4711 38.9615 14.3733C37.6562 14.1247 36.3304 13.9999 35.0017 14.0006C23.4158 13.9992 13.9942 23.4209 13.9942 34.9998C13.9942 46.5787 23.4158 56.0003 34.9947 56.0003C36.3201 56.0006 37.6426 55.8767 38.9449 55.6304C39.4813 55.5327 40.0348 55.6381 40.4978 55.9259C40.9608 56.2138 41.3002 56.6635 41.4499 57.1878L44.1337 66.4293C44.2186 66.7197 44.2426 67.0246 44.2045 67.3247C44.1663 67.6249 44.0667 67.914 43.9119 68.174C43.757 68.434 43.5503 68.6593 43.3046 68.8359C43.0588 69.0125 42.7793 69.1365 42.4835 69.2003C40.025 69.7341 37.5161 70.0021 35.0003 69.9998Z" fill="currentColor"/></svg>';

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
    expand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>',
    close:  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>',
    send:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>',
    wand:   '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 4V2"/><path d="M15 16v-2"/><path d="M8 9h2"/><path d="M20 9h2"/><path d="M17.8 11.8L19 13"/><path d="M15 9h0"/><path d="M17.8 6.2L19 5"/><path d="m3 21 9-9"/><path d="M12.2 6.2L11 5"/></svg>',
  };

  /* v2 nav: 9 items across 3 groups (pruned from 17).
     Merges:
       - Pipeline = Referrals + Leads + Introductions
       - Talent   = Employees
       - Jobs     = ATS jobs + Referable jobs (tabbed)
       - Programs = Challenges + Missions + Recognition
     Removed from sidebar:
       - Notifications (already in topbar bell)
       - Activity (move to topbar slide-out later)
       - Content (becomes resource inside outreach flow) */
  const NAV = [
    { group: 'Main', items: [
      { id: 'dashboard',     label: 'Dashboard',     href: 'dashboard.html',     icon: 'grid' },
      { id: 'referrals',     label: 'Referrals',     href: 'referrals.html',     icon: 'link',  count: '87' },
      { id: 'leads',         label: 'Leads',         href: 'leads.html',         icon: 'leads' },
      { id: 'introductions', label: 'Introductions', href: 'introductions.html', icon: 'intro', count: '24' },
      { id: 'talent',        label: 'Talent',        href: 'employees.html',     icon: 'users', count: '64', aliases: ['employees'] },
      { id: 'jobs',          label: 'Jobs',          href: 'jobs-ats.html',      icon: 'bag',                aliases: ['jobs-ats','jobs-referable'] },
      { id: 'analytics',     label: 'Analytics',     href: 'analytics.html',     icon: 'chart' },
    ]},
    { group: 'Engage', items: [
      { id: 'programs',    label: 'Programs',    href: 'challenges.html',  icon: 'trophy', aliases: ['challenges','challenge-detail','missions'] },
      { id: 'recognition', label: 'Recognition', href: 'recognition.html', icon: 'heart' },
      { id: 'leaderboard', label: 'Leaderboard', href: 'leaderboard.html', icon: 'star' },
      { id: 'activity',    label: 'Activity',    href: 'activity.html',    icon: 'pulse' },
      { id: 'store',       label: 'Store',       href: 'store.html',       icon: 'cart' },
    ]},
    { group: 'System', items: [
      { id: 'notifications', label: 'Notifications', href: 'notifications.html', icon: 'bell' },
      { id: 'settings',      label: 'Settings',      href: 'settings.html',      icon: 'cog' },
    ]},
  ];

  /* Sub-navigation map: parent hub -> array of child tabs.
     Only true merged hubs need sub-tabs (Jobs and Programs). */
  const SUBNAV = {
    jobs: [
      { id: 'jobs-ats',       label: 'ATS jobs',       href: 'jobs-ats.html' },
      { id: 'jobs-referable', label: 'Referable jobs', href: 'jobs-referable.html' },
    ],
    programs: [
      { id: 'challenges', label: 'Challenges', href: 'challenges.html' },
      { id: 'missions',   label: 'Missions',   href: 'missions.html'   },
    ],
  };

  const ACCENTS = ['purple', 'blue', 'coral', 'teal'];
  const FONTS = [
    { id: 'option-a', label: 'A', name: 'Modern' },
    { id: 'option-b', label: 'B', name: 'Engineered' },
    { id: 'option-c', label: 'C', name: 'Soft' },
    { id: 'option-d', label: 'D', name: 'Futuristic' },
    { id: 'option-e', label: 'E', name: 'Editorial' },
  ];

  /* ---------- state ---------- */
  function readState() {
    const url = new URL(window.location.href);
    const ls = (k, d) => { try { return localStorage.getItem(k) || d; } catch { return d; } };
    return {
      accent: url.searchParams.get('accent') || ls('cruit-accent', 'purple'),
      theme:  url.searchParams.get('theme')  || ls('cruit-theme', 'light'),
      font:   url.searchParams.get('font')   || ls('cruit-font', 'option-a'),
    };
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
    html.dataset.theme = s.theme;
    html.dataset.accent = s.accent;
    html.dataset.font = s.font;
  }

  /* ---------- greeting ---------- */
  function getGreeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }

  /* ---------- sidebar ---------- */
  function buildSidebar(active) {
    let html = `
      <div class="brand">
        <div class="brand-mark" aria-label="Cruit">${CRUIT_MARK}</div>
        <div class="brand-text"><b>cruit.</b><span>admin · CRM</span></div>
      </div>
    `;
    NAV.forEach(g => {
      html += `<div class="nav-group"><span class="nav-group-label">${g.group}</span>`;
      g.items.forEach(it => {
        const aliases = it.aliases || [];
        const isActive = (active === it.id)
          || aliases.includes(active)
          || (active === 'challenge-detail' && it.id === 'programs')
          || (active === 'empty-state' && it.id === 'settings');
        const cls = 'nav-item' + (isActive ? ' active' : '');
        const cnt = it.count ? `<span class="count">${it.count}</span>` : '';
        html += `<a class="${cls}" href="${it.href}${window.location.search}" data-tip="${it.label}">
          <span class="ico" aria-hidden="true">${ICONS[it.icon] || ICONS.grid}</span>
          <span class="label-text">${it.label}</span>
          ${cnt}
        </a>`;
      });
      html += `</div>`;
    });
    html += `
      <a href="../index.html${window.location.search}" class="nav-item sidebar-footer" style="margin-top:auto" data-tip="Back to gallery">
        <span class="ico" aria-hidden="true">${ICONS.home}</span>
        <span class="label-text">Back to gallery</span>
      </a>
      <div class="cmdk-hint">
        <span style="width:14px;height:14px;display:inline-grid;place-items:center;color:var(--text-muted)">${ICONS.search}</span>
        <span class="label-text">Search</span> <kbd>⌘K</kbd>
      </div>
    `;
    return html;
  }

  /* ---------- topbar ---------- */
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
      <button class="cmdk-search" aria-label="Search or ask AI" id="cmdk-trigger">
        <span class="cs-icon" aria-hidden="true">${ICONS.search}</span>
        <span class="cs-text">Search or ask AI…<span class="cs-cursor"></span></span>
        <span class="ai-pill"><span class="ai-sparkle">${AI_SPARKLE}</span>AI</span>
        <span class="cs-kbd"><kbd>⌘</kbd><kbd>K</kbd></span>
      </button>
      <button class="whats-new-btn" id="whats-new-btn" aria-label="What's new in v2" title="What's new in v2">
        <span class="ai-sparkle" style="width:14px;height:14px;display:inline-flex;color:var(--accent)">${AI_SPARKLE}</span>
        <span>What's new</span>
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

  /* ---------- AI Command Palette ---------- */
  function buildCommandPalette() {
    const el = document.createElement('div');
    el.className = 'cmdk-overlay';
    el.id = 'cmdk-overlay';
    el.innerHTML = `
      <div class="cmdk-modal" role="dialog" aria-label="Command palette">
        <div class="cmdk-input-wrap">
          <span class="ico">${ICONS.search}</span>
          <input type="text" placeholder="Search pages, actions, or ask AI anything…" id="cmdk-input" autocomplete="off" />
          <span class="ai-pill"><span class="ai-sparkle" style="width:12px;height:12px;display:inline-flex">${AI_SPARKLE}</span>AI</span>
          <kbd>ESC</kbd>
        </div>
        <div class="cmdk-body">
          <div class="cmdk-group">
            <div class="cmdk-group-label">AI Actions</div>
            <div class="cmdk-item ai-item">
              <span class="ico" style="color:var(--accent)">${AI_SPARKLE}</span>
              Summarize today's activity
              <span class="hint">AI</span>
            </div>
            <div class="cmdk-item ai-item">
              <span class="ico" style="color:var(--accent)">${AI_SPARKLE}</span>
              Draft referral message for open roles
              <span class="hint">AI</span>
            </div>
            <div class="cmdk-item ai-item">
              <span class="ico" style="color:var(--accent)">${AI_SPARKLE}</span>
              Find best candidates to nudge
              <span class="hint">AI</span>
            </div>
            <div class="cmdk-item ai-item">
              <span class="ico" style="color:var(--accent)">${AI_SPARKLE}</span>
              Predict hiring pipeline this quarter
              <span class="hint">AI</span>
            </div>
          </div>
          <div class="cmdk-group">
            <div class="cmdk-group-label">Pages</div>
            <div class="cmdk-item"><span class="ico">${ICONS.grid}</span>Dashboard<span class="hint">page</span></div>
            <div class="cmdk-item"><span class="ico">${ICONS.users}</span>Employees<span class="hint">page</span></div>
            <div class="cmdk-item"><span class="ico">${ICONS.link}</span>Referrals<span class="hint">page</span></div>
            <div class="cmdk-item"><span class="ico">${ICONS.leads}</span>Leads<span class="hint">page</span></div>
            <div class="cmdk-item"><span class="ico">${ICONS.chart}</span>Analytics<span class="hint">page</span></div>
          </div>
          <div class="cmdk-group">
            <div class="cmdk-group-label">Quick Actions</div>
            <div class="cmdk-item"><span class="ico">${ICONS.link}</span>New referral<span class="hint">action</span></div>
            <div class="cmdk-item"><span class="ico">${ICONS.trophy}</span>Create challenge<span class="hint">action</span></div>
            <div class="cmdk-item"><span class="ico">${ICONS.bell}</span>View notifications<span class="hint">action</span></div>
          </div>
        </div>
        <div class="cmdk-footer">
          <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
          <span><kbd>↵</kbd> Open</span>
          <span><kbd>ESC</kbd> Close</span>
          <span style="margin-left:auto;display:flex;align-items:center;gap:4px;"><span class="ai-sparkle" style="width:12px;height:12px;display:inline-flex;color:var(--accent)">${AI_SPARKLE}</span> Type naturally to ask AI</span>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    el.addEventListener('click', (e) => { if (e.target === el) closeCmdk(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && el.classList.contains('open')) closeCmdk();
    });
  }

  function openCmdk() {
    const el = document.getElementById('cmdk-overlay');
    if (el) {
      el.classList.add('open');
      const input = document.getElementById('cmdk-input');
      if (input) { input.value = ''; input.focus(); }
    }
  }
  function closeCmdk() {
    const el = document.getElementById('cmdk-overlay');
    if (el) el.classList.remove('open');
  }

  /* ---------- Copilot Panel ---------- */
  function buildCopilot() {
    const greeting = getGreeting();
    const el = document.createElement('div');
    el.innerHTML = `
      <button class="copilot-toggle" id="copilot-toggle" aria-label="Open AI Copilot" title="AI Copilot">
        <span class="ai-sparkle">${AI_SPARKLE}</span>
      </button>
      <div class="copilot-panel" id="copilot-panel">
        <div class="copilot-header">
          <h3><span class="ai-sparkle" style="width:18px;height:18px;display:inline-flex;color:var(--accent)">${AI_SPARKLE}</span> Cruit Copilot</h3>
          <span class="v2-badge">AI</span>
          <button class="close-btn" id="copilot-close" aria-label="Close">
            <span style="width:14px;height:14px;display:inline-grid;place-items:center">${ICONS.close}</span>
          </button>
        </div>
        <div class="copilot-body" id="copilot-body">
          <div class="copilot-msg ai">
            <span class="av av-7" style="width:28px;height:28px;font-size:12px;">${AI_SPARKLE}</span>
            <div class="bubble">
              <strong>${greeting}!</strong> Here's your daily briefing:<br/><br/>
              <strong>3 referrals</strong> need review — 2 are strong matches for the Senior Frontend role.<br/><br/>
              The <strong>Engineering Blitz</strong> challenge ends in 2 days with 80% participation.<br/><br/>
              <strong>Sarah Chen</strong> (top referrer) hasn't been active in 5 days — consider a nudge?
              <div class="action-link">→ View pending referrals</div>
            </div>
          </div>
        </div>
        <div class="copilot-input-bar">
          <input type="text" placeholder="Ask anything about your CRM…" />
          <button class="send-btn" aria-label="Send">
            <span style="width:14px;height:14px;display:inline-grid;place-items:center">${ICONS.send}</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    document.getElementById('copilot-toggle').addEventListener('click', () => {
      document.getElementById('copilot-panel').classList.toggle('open');
    });
    document.getElementById('copilot-close').addEventListener('click', () => {
      document.getElementById('copilot-panel').classList.remove('open');
    });

    // Send message on Enter
    const input = el.querySelector('.copilot-input-bar input');
    const sendBtn = el.querySelector('.copilot-input-bar .send-btn');
    function sendMessage() {
      const text = (input.value || '').trim();
      if (!text) return;
      input.value = '';
      Copilot.userMessage(text);
      setTimeout(() => Copilot.aiReply(generateFakeReply(text)), 600);
    }
    if (input) input.addEventListener('keydown', (e) => { if (e.key === 'Enter') sendMessage(); });
    if (sendBtn) sendBtn.addEventListener('click', sendMessage);
  }

  function generateFakeReply(prompt) {
    const p = prompt.toLowerCase();
    if (p.includes('referral')) return 'You have <strong>23 active referrals</strong> right now — 8 in screening, 11 in interview, 4 awaiting offer. The strongest match is <strong>James Chen</strong> for Senior Frontend Engineer.';
    if (p.includes('hire') || p.includes('hiring')) return 'On track to hire <strong>92 candidates this quarter</strong> — 5 days ahead of plan. Engineering leads with <strong>+20%</strong> velocity vs target.';
    if (p.includes('top') || p.includes('best')) return 'Top 3 referrers this month: <strong>Sarah Chen (23)</strong>, <strong>Marco Rossi (18)</strong>, <strong>Lisa Kumar (14)</strong>. Combined they\'ve closed 7 hires worth roughly <strong>€84K</strong> in referral rewards.';
    if (p.includes('challenge') || p.includes('program')) return 'Engineering Blitz ends in <strong>2 days</strong> with 80% participation. Want me to draft a Design challenge to balance the pipeline?';
    return 'Based on the last 30 days I see <strong>3 things worth your attention</strong>: pipeline velocity is up 12.5%, Design referrals dropped to 3/week, and 8 top referrers haven\'t been active in 7+ days. Want a deeper breakdown?';
  }

  /* Copilot API — open / close / inject messages */
  const Copilot = {
    open() {
      const panel = document.getElementById('copilot-panel');
      if (panel) panel.classList.add('open');
    },
    close() {
      const panel = document.getElementById('copilot-panel');
      if (panel) panel.classList.remove('open');
    },
    userMessage(text) {
      const body = document.getElementById('copilot-body');
      if (!body) return;
      const msg = document.createElement('div');
      msg.className = 'copilot-msg user';
      msg.style.cssText = 'flex-direction: row-reverse;';
      msg.innerHTML = `
        <span class="av av-2" style="width:28px;height:28px;font-size:11px;">AC</span>
        <div class="bubble" style="background:var(--accent);color:var(--accent-foreground);">${escapeHtml(text)}</div>
      `;
      body.appendChild(msg);
      body.scrollTop = body.scrollHeight;
    },
    aiReply(html, options) {
      options = options || {};
      const body = document.getElementById('copilot-body');
      if (!body) return;

      // Typing indicator first
      const typing = document.createElement('div');
      typing.className = 'copilot-msg ai';
      typing.innerHTML = `
        <span class="av av-7" style="width:28px;height:28px;font-size:11px;background:linear-gradient(135deg,var(--accent),var(--accent-700));display:grid;place-items:center;color:white;">${AI_SPARKLE}</span>
        <div class="ai-typing"><span class="dot"></span><span class="dot"></span><span class="dot"></span></div>
      `;
      body.appendChild(typing);
      body.scrollTop = body.scrollHeight;

      const totalDelay = options.delay != null ? options.delay : 1100;
      setTimeout(() => {
        typing.remove();
        const msg = document.createElement('div');
        msg.className = 'copilot-msg ai';
        msg.innerHTML = `
          <span class="av av-7" style="width:28px;height:28px;font-size:11px;background:linear-gradient(135deg,var(--accent),var(--accent-700));display:grid;place-items:center;color:white;">${AI_SPARKLE}</span>
          <div class="bubble"><span class="ai-stream"></span></div>
        `;
        body.appendChild(msg);
        body.scrollTop = body.scrollHeight;
        // Stream characters
        streamText(msg.querySelector('.ai-stream'), html, options.actions);
      }, totalDelay);
    },
  };

  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function streamText(el, html, actions) {
    // Stream raw HTML safely-ish: split into tokens (chars + tag chunks).
    const tokens = [];
    let i = 0;
    while (i < html.length) {
      if (html[i] === '<') {
        const end = html.indexOf('>', i);
        if (end === -1) { tokens.push(html[i]); i++; continue; }
        tokens.push(html.slice(i, end + 1));
        i = end + 1;
      } else {
        tokens.push(html[i]);
        i++;
      }
    }
    let j = 0;
    const body = document.getElementById('copilot-body');
    function step() {
      if (j < tokens.length) {
        el.innerHTML += tokens[j];
        j++;
        if (body) body.scrollTop = body.scrollHeight;
        const ch = tokens[j - 1] || '';
        // Slight pause after punctuation
        const delay = /[.!?]/.test(ch) ? 90 : (ch.length > 1 ? 0 : 14 + Math.random() * 14);
        setTimeout(step, delay);
      } else {
        if (actions && actions.length) {
          const wrap = document.createElement('div');
          wrap.style.cssText = 'display:flex;gap:6px;margin-top:10px;flex-wrap:wrap;';
          actions.forEach(a => {
            const b = document.createElement('button');
            b.className = 'btn btn-ai btn-sm';
            b.innerHTML = `<span class="ai-sparkle" style="width:12px;height:12px;display:inline-flex">${AI_SPARKLE}</span> ${a.label}`;
            b.addEventListener('click', a.onClick || (() => {}));
            wrap.appendChild(b);
          });
          el.parentNode.appendChild(wrap);
          if (body) body.scrollTop = body.scrollHeight;
        }
      }
    }
    step();
  }

  /* ---------- floating controls ---------- */
  function buildControls(state) {
    const wrap = document.createElement('div');
    wrap.id = 'cruit-controls';
    wrap.innerHTML = `
      <style>
        #cruit-controls {
          position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%);
          z-index: 100; display: flex; align-items: center; gap: 8px;
          padding: 6px 8px; background: var(--surface-glass); border: 1px solid var(--border);
          border-radius: 999px; backdrop-filter: blur(14px); -webkit-backdrop-filter: blur(14px);
          box-shadow: var(--shadow-lg); font-family: var(--font-body);
        }
        #cruit-controls .group { display: flex; align-items: center; gap: 4px; padding: 0 6px; border-right: 1px solid var(--border); }
        #cruit-controls .group:last-child { border-right: none; }
        #cruit-controls .group-label { font-size: 10px; color: var(--text-muted); font-weight: 600; letter-spacing: 0.06em; text-transform: uppercase; padding-right: 4px; }
        #cruit-controls .sw { width: 20px; height: 20px; border-radius: 50%; cursor: pointer; border: 2px solid transparent; transition: transform 120ms, border-color 120ms; }
        #cruit-controls .sw:hover { transform: scale(1.1); }
        #cruit-controls .sw.active { border-color: var(--text-primary); }
        #cruit-controls .sw.purple { background: linear-gradient(135deg, hsl(262 83% 65%), hsl(262 83% 50%)); }
        #cruit-controls .sw.blue   { background: linear-gradient(135deg, hsl(220 85% 65%), hsl(220 85% 50%)); }
        #cruit-controls .sw.coral  { background: linear-gradient(135deg, hsl(12 85% 67%), hsl(12 85% 53%)); }
        #cruit-controls .sw.teal   { background: linear-gradient(135deg, hsl(172 70% 50%), hsl(172 70% 36%)); }
        #cruit-controls .fb { width: 24px; height: 24px; border-radius: 50%; font-family: var(--font-display); font-weight: 700; font-size: 11px; color: var(--text-secondary); cursor: pointer; background: transparent; border: none; transition: background 120ms, color 120ms; }
        #cruit-controls .fb:hover { background: var(--surface-2); color: var(--text-primary); }
        #cruit-controls .fb.active { background: var(--accent); color: var(--accent-foreground); }
        #cruit-controls .tg { width: 28px; height: 28px; border-radius: 50%; display: grid; place-items: center; color: var(--text-muted); cursor: pointer; transition: background 120ms, color 120ms; }
        #cruit-controls .tg:hover { background: var(--surface-2); color: var(--text-primary); }
        #cruit-controls .tg.active { background: var(--accent-soft); color: var(--accent); }
        #cruit-controls .tg svg { width: 14px; height: 14px; }
        @media (max-width: 700px) {
          #cruit-controls { bottom: 12px; padding: 4px 6px; gap: 4px; }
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

      // Inject sub-navigation for hub pages (Pipeline, Jobs, Programs).
      // opts.subnav = { parent: 'pipeline'|'jobs'|'programs', active: 'referrals'|... }
      if (opts.subnav) {
        const subHtml = Shell.subnav(opts.subnav.parent, opts.subnav.active);
        // Prefer to mount in an explicit slot if the page provides one;
        // otherwise insert right after the first .page-header.
        const slot = document.getElementById('subnav-slot');
        if (slot) {
          slot.outerHTML = subHtml;
        } else {
          const hdr = document.querySelector('.page .page-header');
          if (hdr) hdr.insertAdjacentHTML('afterend', subHtml);
        }
      }

      // Sidebar collapse — default expanded, user can collapse via toggle. Preference persisted.
      const shellEl = document.querySelector('.shell');
      let collapsed = false;
      try { collapsed = localStorage.getItem('cruit-sidebar-collapsed') === '1'; } catch {}
      if (shellEl && collapsed) shellEl.classList.add('sidebar-collapsed');

      // Inject toggle as a sibling of .sidebar (direct child of .shell) so it
      // can't be clipped by sidebar overflow / sticky.
      let toggle = document.querySelector('.sidebar-toggle');
      if (!toggle && shellEl) {
        toggle = document.createElement('button');
        toggle.className = 'sidebar-toggle';
        toggle.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
        toggle.setAttribute('title', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
        toggle.innerHTML = ICONS.expand;
        shellEl.appendChild(toggle);
      }
      if (toggle && shellEl) {
        toggle.addEventListener('click', () => {
          const isNow = shellEl.classList.toggle('sidebar-collapsed');
          try { localStorage.setItem('cruit-sidebar-collapsed', isNow ? '1' : '0'); } catch {}
          toggle.setAttribute('aria-label', isNow ? 'Expand sidebar' : 'Collapse sidebar');
          toggle.setAttribute('title', isNow ? 'Expand sidebar' : 'Collapse sidebar');
        });
      }

      // Scroll-based topbar crumb fade-in (hides duplicate page H1).
      // Threshold: 56px down OR after the first H1 inside .page leaves viewport.
      const topbarEl = document.querySelector('header.topbar');
      if (topbarEl) {
        const onScroll = () => {
          const scrolled = (window.scrollY || document.documentElement.scrollTop || 0) > 56;
          topbarEl.classList.toggle('scrolled', scrolled);
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        onScroll();
      }

      // What's new tour (CruitTour loaded async by injectTour())
      const whatsNew = document.getElementById('whats-new-btn');
      if (whatsNew) {
        whatsNew.addEventListener('click', () => {
          if (window.CruitTour) return window.CruitTour.start();
          let n = 0;
          const t = setInterval(() => {
            if (window.CruitTour) { clearInterval(t); window.CruitTour.start(); }
            else if (++n > 40) clearInterval(t);
          }, 100);
        });
      }

      // Cmd+K
      buildCommandPalette();
      document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
          e.preventDefault();
          openCmdk();
        }
      });
      const cmdkTrigger = document.getElementById('cmdk-trigger');
      if (cmdkTrigger) cmdkTrigger.addEventListener('click', openCmdk);

      // Copilot
      const isIframed = window.parent !== window;
      if (!isIframed) {
        buildCopilot();
        buildControls(currentState);
        writeState(currentState);
        updateLinks();
      }

      // Listen for gallery broadcasts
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
    },
    icon(name) { return ICONS[name] || ''; },
    greeting() { return getGreeting(); },
    aiSparkle() { return AI_SPARKLE; },
    /* Render a sub-nav pill strip for a hub. Pass parent id ('pipeline'|'jobs'|'programs')
       and the active child id, plus an optional mount selector. */
    subnav(parent, activeId, mountSelector) {
      const tabs = SUBNAV[parent];
      if (!tabs) return '';
      const html = `<nav class="subnav" aria-label="${parent} sub-navigation">${tabs.map(t => `
        <a class="subnav-tab ${t.id === activeId ? 'active' : ''}" href="${t.href}">
          ${t.label}${t.count ? `<span class="subnav-count">${t.count}</span>` : ''}
        </a>`).join('')}</nav>`;
      if (mountSelector) {
        const host = document.querySelector(mountSelector);
        if (host) host.insertAdjacentHTML('afterend', html);
      }
      return html;
    },
  };

  window.Shell = Shell;
  window.ICONS = ICONS;
  window.AI_SPARKLE = AI_SPARKLE;
  window.Copilot = Copilot;
})();
