/* Cruit v2 · "What's New" interactive tour
   3 steps showcasing AI features. Spotlight + typing + fake AI actions.
   Trigger:
     - Auto on first visit (via dashboard inline script checking localStorage)
     - Manual via topbar "What's new" button
   Persist: localStorage 'cruit-tour-seen' = '1' after completion.
*/
(function () {
  const AI_SPARKLE_SVG = '<svg viewBox="0 0 24 24" fill="none"><path d="M12 2L13.09 8.26L18 6L14.74 10.91L21 12L14.74 13.09L18 18L13.09 15.74L12 22L10.91 15.74L6 18L9.26 13.09L3 12L9.26 10.91L6 6L10.91 8.26L12 2Z" fill="currentColor" opacity="0.9"/></svg>';

  /* ---------- inject styles once ---------- */
  function injectStyles() {
    if (document.getElementById('cruit-tour-styles')) return;
    const s = document.createElement('style');
    s.id = 'cruit-tour-styles';
    s.textContent = `
      /* Backdrop is invisible — used only for click-to-close.
         The spotlight's box-shadow handles the dim effect. */
      .tour-backdrop {
        position: fixed; inset: 0; z-index: 8999;
        background: transparent;
        opacity: 0;
        pointer-events: none;
        transition: opacity 250ms;
      }
      .tour-backdrop.show { opacity: 1; pointer-events: auto; }

      .tour-spotlight {
        position: fixed;
        z-index: 9001;
        border-radius: 12px;
        box-shadow:
          0 0 0 9999px rgba(8, 8, 14, 0.55),
          0 0 0 2px hsl(var(--accent-h) var(--accent-s) var(--accent-l) / 0.95),
          0 0 0 7px hsl(var(--accent-h) var(--accent-s) var(--accent-l) / 0.22),
          0 12px 32px rgba(0,0,0,0.4);
        pointer-events: none;
        transition: top 400ms var(--ease-out), left 400ms var(--ease-out),
                    width 400ms var(--ease-out), height 400ms var(--ease-out);
        opacity: 0;
      }
      .tour-spotlight.show { opacity: 1; animation: tour-pulse 2.4s var(--ease-out) infinite; }
      @keyframes tour-pulse {
        0%, 100% { box-shadow:
          0 0 0 9999px rgba(8, 8, 14, 0.55),
          0 0 0 2px hsl(var(--accent-h) var(--accent-s) var(--accent-l) / 0.95),
          0 0 0 7px hsl(var(--accent-h) var(--accent-s) var(--accent-l) / 0.22),
          0 12px 32px rgba(0,0,0,0.4); }
        50% { box-shadow:
          0 0 0 9999px rgba(8, 8, 14, 0.55),
          0 0 0 2px hsl(var(--accent-h) var(--accent-s) var(--accent-l) / 1),
          0 0 0 14px hsl(var(--accent-h) var(--accent-s) var(--accent-l) / 0.14),
          0 12px 32px rgba(0,0,0,0.4); }
      }

      .tour-tooltip {
        position: fixed;
        z-index: 9002;
        width: 360px;
        max-width: calc(100vw - 32px);
        background: var(--surface-1);
        border: 1px solid var(--border);
        border-radius: 16px;
        padding: 22px 24px 18px;
        box-shadow: 0 24px 64px rgba(0,0,0,0.4), 0 4px 12px rgba(0,0,0,0.16);
        opacity: 0;
        transform: translateY(8px);
        transition: opacity 250ms, transform 250ms var(--ease-spring), top 400ms var(--ease-out), left 400ms var(--ease-out);
        pointer-events: none; /* IMPORTANT: invisible-but-positioned tooltip must not swallow clicks */
      }
      .tour-tooltip.show { opacity: 1; transform: translateY(0); pointer-events: auto; }
      .tour-tooltip::before {
        content: '';
        position: absolute;
        width: 12px; height: 12px;
        background: var(--surface-1);
        border-left: 1px solid var(--border);
        border-top: 1px solid var(--border);
        transform: rotate(45deg);
      }
      .tour-tooltip[data-arrow='top']::before { top: -7px; left: 32px; }
      .tour-tooltip[data-arrow='right']::before { right: -7px; top: 32px; transform: rotate(135deg); }
      .tour-tooltip[data-arrow='bottom']::before { bottom: -7px; right: 32px; transform: rotate(225deg); }
      .tour-tooltip[data-arrow='left']::before { left: -7px; top: 32px; transform: rotate(-45deg); }

      .tour-tooltip .step-meta {
        display: flex; align-items: center; gap: 8px;
        font-size: 10px; font-weight: 700;
        letter-spacing: 0.1em; text-transform: uppercase;
        color: var(--accent);
        margin-bottom: 10px;
      }
      .tour-tooltip .step-meta .progress {
        margin-left: auto;
        font-family: var(--font-mono);
        font-size: 11px; color: var(--text-muted);
        letter-spacing: 0;
        text-transform: none;
        font-weight: 600;
      }
      .tour-tooltip h3 {
        font-family: var(--font-display);
        font-size: 18px;
        font-weight: var(--display-weight, 700);
        letter-spacing: var(--display-tracking, -0.01em);
        font-style: var(--display-style, normal);
        color: var(--text-primary);
        margin: 0 0 8px;
        line-height: 1.3;
      }
      .tour-tooltip p {
        font-size: 13px; line-height: 1.55;
        color: var(--text-secondary);
        margin: 0 0 16px;
      }
      .tour-tooltip .demo-area {
        background: var(--surface-2);
        border: 1px dashed var(--border-strong);
        border-radius: 10px;
        padding: 12px 14px;
        margin-bottom: 16px;
        font-size: 12px;
        color: var(--text-secondary);
        min-height: 44px;
        display: flex; align-items: center; gap: 8px;
      }
      .tour-tooltip .demo-area .typed {
        font-family: var(--font-mono);
        color: var(--text-primary);
      }
      .tour-tooltip .demo-area .caret {
        display: inline-block;
        width: 1px; height: 14px;
        background: var(--accent);
        animation: tour-caret 1s steps(1) infinite;
        vertical-align: middle;
      }
      @keyframes tour-caret { 0%, 50% { opacity: 1; } 51%, 100% { opacity: 0; } }
      .tour-tooltip .demo-result {
        margin-top: 6px;
        padding: 8px 10px;
        background: var(--accent-softer);
        border-radius: 6px;
        font-size: 12px;
        color: var(--accent);
        font-weight: 500;
        opacity: 0;
        transform: translateY(4px);
        transition: opacity 250ms, transform 250ms var(--ease-spring);
      }
      .tour-tooltip .demo-result.show { opacity: 1; transform: translateY(0); }

      .tour-tooltip .actions {
        display: flex; align-items: center; gap: 8px;
      }
      .tour-tooltip .dots { display: flex; gap: 6px; margin-right: auto; }
      .tour-tooltip .dot {
        width: 6px; height: 6px; border-radius: 50%;
        background: var(--surface-3); transition: background 200ms, width 200ms;
      }
      .tour-tooltip .dot.active { background: var(--accent); width: 18px; border-radius: 3px; }
      .tour-tooltip button {
        height: 32px; padding: 0 14px;
        border-radius: 8px; font-size: 12px; font-weight: 600;
        cursor: pointer; transition: background 120ms, color 120ms, transform 120ms;
        border: 1px solid transparent;
      }
      .tour-tooltip .btn-skip { color: var(--text-muted); background: transparent; }
      .tour-tooltip .btn-skip:hover { color: var(--text-primary); }
      .tour-tooltip .btn-next {
        background: var(--accent); color: var(--accent-foreground);
        display: inline-flex; align-items: center; gap: 6px;
      }
      .tour-tooltip .btn-next:hover { background: var(--accent-hover); transform: translateY(-1px); }

      .tour-confetti {
        position: fixed; inset: 0; z-index: 9100;
        pointer-events: none; overflow: hidden;
      }
      .tour-confetti .piece {
        position: absolute;
        width: 8px; height: 8px;
        opacity: 0;
        animation: tour-confetti-fall 1.6s cubic-bezier(0.2, 0.7, 0.4, 1) forwards;
      }
      @keyframes tour-confetti-fall {
        0% { opacity: 1; transform: translate(0, 0) rotate(0deg) scale(0.6); }
        100% { opacity: 0; transform: translate(var(--tx), 80vh) rotate(720deg) scale(1); }
      }
    `;
    document.head.appendChild(s);
  }

  /* ---------- steps ---------- */
  const STEPS = [
    {
      selector: '#cmdk-trigger',
      arrow: 'top',
      tag: 'AI · Step 1 of 3',
      title: 'Search or ask anything · ⌘K',
      body: 'The command palette is your AI brain. Search pages, take actions, or ask in natural language. AI understands your CRM context.',
      demo: { type: 'typing', text: 'show me referrals that need review', result: '→ Found 8 pending referrals — 3 strong matches' },
    },
    {
      selector: '#copilot-toggle',
      arrow: 'right',
      tag: 'AI · Step 2 of 3',
      title: 'Your contextual Copilot',
      body: 'A smart sidebar that adapts per page — daily briefings on the dashboard, candidate summaries on profiles, chart explanations on analytics.',
      demo: { type: 'typing', text: 'what changed since yesterday?', result: '→ 3 hires confirmed · 12 new referrals · Engineering 20% above plan' },
    },
    {
      selector: '.ai-hero-actions',
      arrow: 'bottom',
      tag: 'AI · Step 3 of 3',
      title: 'Smart Actions take action',
      body: 'AI buttons throughout the CRM don\'t just suggest — they can draft, predict, and execute with your approval. Never auto-acts without confirmation.',
      demo: { type: 'action', label: 'Drafting 5 personalized referral nudges…', result: '✓ Drafts ready — review and send' },
    },
  ];

  /* ---------- state ---------- */
  let idx = 0;
  let backdrop, spotlight, tooltip, typingTimer;

  /* ---------- helpers ---------- */
  function rect(el) {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return { top: r.top, left: r.left, width: r.width, height: r.height };
  }

  function positionSpotlight(el) {
    const r = rect(el);
    if (!r || r.width === 0) return null;
    const pad = 8;
    spotlight.style.top = (r.top - pad) + 'px';
    spotlight.style.left = (r.left - pad) + 'px';
    spotlight.style.width = (r.width + pad * 2) + 'px';
    spotlight.style.height = (r.height + pad * 2) + 'px';
    return r;
  }

  function positionTooltip(targetRect, arrow) {
    if (!targetRect) {
      tooltip.style.top = '50%';
      tooltip.style.left = '50%';
      tooltip.style.transform = 'translate(-50%, -50%)';
      return;
    }
    const gap = 20;
    const tw = 360, th = tooltip.offsetHeight || 260;
    let top, left;
    if (arrow === 'top') {
      top = targetRect.top + targetRect.height + gap;
      left = Math.max(16, Math.min(window.innerWidth - tw - 16, targetRect.left));
    } else if (arrow === 'bottom') {
      top = targetRect.top - th - gap;
      left = Math.max(16, Math.min(window.innerWidth - tw - 16, targetRect.left + targetRect.width - tw));
    } else if (arrow === 'right') {
      top = Math.max(16, targetRect.top);
      left = targetRect.left - tw - gap;
    } else { // left
      top = Math.max(16, targetRect.top);
      left = targetRect.left + targetRect.width + gap;
    }
    // Bounds
    if (top + th > window.innerHeight - 16) top = window.innerHeight - th - 16;
    if (top < 16) top = 16;
    if (left < 16) left = 16;
    if (left + tw > window.innerWidth - 16) left = window.innerWidth - tw - 16;

    tooltip.style.top = top + 'px';
    tooltip.style.left = left + 'px';
    tooltip.style.transform = '';
    tooltip.setAttribute('data-arrow', arrow);
  }

  function typeText(el, text, done) {
    clearTimeout(typingTimer);
    el.innerHTML = '<span class="typed"></span><span class="caret"></span>';
    const typed = el.querySelector('.typed');
    let i = 0;
    function step() {
      if (i <= text.length) {
        typed.textContent = text.slice(0, i);
        i++;
        typingTimer = setTimeout(step, 38 + Math.random() * 30);
      } else {
        const caret = el.querySelector('.caret');
        if (caret) caret.remove();
        if (done) done();
      }
    }
    step();
  }

  function renderStep(i) {
    const step = STEPS[i];
    const target = document.querySelector(step.selector);

    // Tooltip content
    tooltip.innerHTML = `
      <div class="step-meta">
        <span style="width:12px;height:12px;display:inline-flex">${AI_SPARKLE_SVG}</span>
        ${step.tag}
        <span class="progress">${i + 1} / ${STEPS.length}</span>
      </div>
      <h3>${step.title}</h3>
      <p>${step.body}</p>
      <div class="demo-area" id="tour-demo-area">
        <span class="typed"></span><span class="caret"></span>
      </div>
      <div class="demo-result" id="tour-demo-result"></div>
      <div class="actions">
        <div class="dots">
          ${STEPS.map((_, j) => `<span class="dot ${j === i ? 'active' : ''}"></span>`).join('')}
        </div>
        <button class="btn-skip" id="tour-skip">${i === STEPS.length - 1 ? 'Close' : 'Skip tour'}</button>
        <button class="btn-next" id="tour-next">
          ${i === STEPS.length - 1 ? 'Got it' : 'Next'}
          ${i === STEPS.length - 1 ? '' : '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/></svg>'}
        </button>
      </div>
    `;

    // Position — set top/left BEFORE adding .show so it doesn't flash at (0,0).
    // Use visibility:hidden trick so we can measure tooltip dims for placement.
    tooltip.style.visibility = 'hidden';
    tooltip.classList.add('show');

    const r = positionSpotlight(target);
    if (r) {
      positionTooltip(r, step.arrow);
      spotlight.classList.add('show');
    } else {
      spotlight.classList.remove('show');
      tooltip.removeAttribute('data-arrow');
      tooltip.style.top = '50%';
      tooltip.style.left = '50%';
      tooltip.style.transform = 'translate(-50%, -50%)';
    }
    requestAnimationFrame(() => { tooltip.style.visibility = ''; });

    // Demo animation. After the result appears, the tooltip grows taller —
    // re-position so it doesn't run off the bottom of the viewport.
    const demoArea = document.getElementById('tour-demo-area');
    const demoResult = document.getElementById('tour-demo-result');
    function reposition() {
      const target2 = document.querySelector(step.selector);
      if (target2) {
        const r2 = target2.getBoundingClientRect();
        positionTooltip({ top: r2.top, left: r2.left, width: r2.width, height: r2.height }, step.arrow);
      }
    }
    if (step.demo.type === 'typing') {
      typeText(demoArea, step.demo.text, () => {
        setTimeout(() => {
          demoResult.textContent = step.demo.result;
          demoResult.classList.add('show');
          // Wait one frame for the result to layout, then re-anchor the tooltip
          requestAnimationFrame(() => requestAnimationFrame(reposition));
        }, 350);
      });
    } else if (step.demo.type === 'action') {
      demoArea.innerHTML = `<span style="width:14px;height:14px;display:inline-flex;color:var(--accent);">${AI_SPARKLE_SVG}</span><span class="typed">${step.demo.label}</span>`;
      const dots = document.createElement('span');
      dots.style.cssText = 'display:inline-flex;gap:3px;margin-left:6px;';
      dots.innerHTML = '<span style="width:4px;height:4px;border-radius:50%;background:var(--accent);animation:ai-typing-bounce 1.4s ease-in-out infinite;"></span><span style="width:4px;height:4px;border-radius:50%;background:var(--accent);animation:ai-typing-bounce 1.4s ease-in-out 0.2s infinite;"></span><span style="width:4px;height:4px;border-radius:50%;background:var(--accent);animation:ai-typing-bounce 1.4s ease-in-out 0.4s infinite;"></span>';
      demoArea.appendChild(dots);
      setTimeout(() => {
        demoResult.textContent = step.demo.result;
        demoResult.classList.add('show');
        requestAnimationFrame(() => requestAnimationFrame(reposition));
      }, 1400);
    }

    // Buttons
    document.getElementById('tour-next').addEventListener('click', next);
    document.getElementById('tour-skip').addEventListener('click', end);
  }

  function next() {
    if (idx < STEPS.length - 1) {
      idx++;
      const result = document.getElementById('tour-demo-result');
      if (result) result.classList.remove('show');
      tooltip.classList.remove('show');
      setTimeout(() => renderStep(idx), 200);
    } else {
      end(true);
    }
  }

  function start() {
    idx = 0;
    injectStyles();

    if (!backdrop) {
      backdrop = document.createElement('div');
      backdrop.className = 'tour-backdrop';
      backdrop.addEventListener('click', () => end(false));
      document.body.appendChild(backdrop);
    }
    // ESC to dismiss
    if (!start._escBound) {
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop && backdrop.classList.contains('show')) end(false);
      });
      start._escBound = true;
    }
    if (!spotlight) {
      spotlight = document.createElement('div');
      spotlight.className = 'tour-spotlight';
      document.body.appendChild(spotlight);
    }
    if (!tooltip) {
      tooltip = document.createElement('div');
      tooltip.className = 'tour-tooltip';
      document.body.appendChild(tooltip);
    }
    // Reset any defensive styles set by a previous end()
    if (tooltip)   { tooltip.style.pointerEvents = ''; }
    if (spotlight) { spotlight.style.pointerEvents = ''; spotlight.style.width = ''; spotlight.style.height = ''; }
    if (backdrop)  { backdrop.style.pointerEvents = ''; }

    backdrop.classList.add('show');
    renderStep(0);

    // Reposition on resize
    window.addEventListener('resize', onResize);
  }

  function onResize() {
    const step = STEPS[idx];
    const target = document.querySelector(step.selector);
    if (target) {
      const r = positionSpotlight(target);
      if (r) positionTooltip(r, step.arrow);
    }
  }

  function end(completed) {
    clearTimeout(typingTimer);
    if (tooltip) {
      tooltip.classList.remove('show');
      // Defensive: force non-interactive immediately so clicks pass through during fade-out.
      tooltip.style.pointerEvents = 'none';
    }
    if (spotlight) {
      spotlight.classList.remove('show');
      spotlight.style.pointerEvents = 'none';
    }
    if (backdrop) {
      backdrop.classList.remove('show');
      backdrop.style.pointerEvents = 'none';
    }
    // After the fade transition, park elements off-screen so nothing they overlap is blocked.
    setTimeout(() => {
      if (tooltip)   { tooltip.style.top   = '-9999px'; tooltip.style.left   = '-9999px'; }
      if (spotlight) { spotlight.style.top = '-9999px'; spotlight.style.left = '-9999px'; spotlight.style.width = '0'; spotlight.style.height = '0'; }
    }, 320);
    window.removeEventListener('resize', onResize);
    try { localStorage.setItem('cruit-tour-seen', '1'); } catch {}
    if (completed) celebrate();
  }

  function celebrate() {
    const wrap = document.createElement('div');
    wrap.className = 'tour-confetti';
    document.body.appendChild(wrap);
    const colors = [
      'hsl(var(--accent-h) var(--accent-s) var(--accent-l))',
      'var(--gold-500)',
      'hsl(var(--accent-h) var(--accent-s) calc(var(--accent-l) + 15%))',
      '#10b981',
      'var(--gold-300)',
    ];
    for (let i = 0; i < 32; i++) {
      const p = document.createElement('div');
      p.className = 'piece';
      const x = Math.random() * window.innerWidth;
      const tx = (Math.random() - 0.5) * 200;
      p.style.left = x + 'px';
      p.style.top = '20vh';
      p.style.background = colors[Math.floor(Math.random() * colors.length)];
      p.style.setProperty('--tx', tx + 'px');
      p.style.animationDelay = (Math.random() * 0.25) + 's';
      p.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
      wrap.appendChild(p);
    }
    setTimeout(() => wrap.remove(), 2200);
  }

  window.CruitTour = { start, end };
})();
