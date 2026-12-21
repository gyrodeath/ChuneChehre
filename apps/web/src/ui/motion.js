// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Production Material 3 Motion & Shell Controller:
// 6 workspace views (landing default, unified finder), bounded ink ripples,
// snackbars, viewport-clamped tooltips, mobile More sheet, and reduced-motion guard.

export function getMotionClientScript() {
  return `
    let activeWorkspaceView = 'landing';
    let activeFinderMode = 'locate';

    function prefersReducedMotion() {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    function triggerM3Ripple(el, clientX, clientY) {
      if (!el || prefersReducedMotion()) return;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const size = Math.max(rect.width, rect.height) * 2.05;
      const x = (typeof clientX === 'number' && clientX > 0) ? (clientX - rect.left) : (rect.width / 2);
      const y = (typeof clientY === 'number' && clientY > 0) ? (clientY - rect.top) : (rect.height / 2);

      const prev = el.querySelector('.m3-ripple-ink');
      if (prev) prev.remove();

      const ink = document.createElement('span');
      ink.className = 'm3-ripple-ink';
      ink.setAttribute('aria-hidden', 'true');
      ink.style.width = size + 'px';
      ink.style.height = size + 'px';
      ink.style.left = (x - size / 2) + 'px';
      ink.style.top = (y - size / 2) + 'px';
      el.appendChild(ink);

      const cleanup = () => { if (ink.parentNode) ink.remove(); };
      ink.addEventListener('animationend', cleanup, { once: true });
      setTimeout(cleanup, 480);
    }

    (function initM3Ripples() {
      const selector = [
        '.btn-primary', '.btn-locate', '.btn-secondary', '.btn-link-action',
        '.m3-btn', '.m3-seg-btn', '.m3-chip',
        '.btn-compare-toggle', '.btn-source-pop', '.btn-view-all-cases',
        '.tab-btn', '.lang-btn', '.theme-btn', '.icon-close-btn',
        '.quick-pick-chip', '.district-tile', '.cases-filter-chip',
        '.profile-tab-btn', '.pilot-btn',
        '.m3-rail-pill', '.nav-item-pill', '.mobile-bottom-pill', '.m3-bottom-pill', '.mobile-more-item', '.mobile-more-row', '.m3-nav-list-row', '.btn-text'
      ].join(',');

      document.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        const target = e.target && e.target.closest ? e.target.closest(selector) : null;
        if (target) triggerM3Ripple(target, e.clientX, e.clientY);
      }, { passive: true });
    })();

    /* ---------- Snackbar / Toast Helper ---------- */
    let _ccSnackbarHost = null;
    function showSnackbar(message, actionLabel, onAction) {
      if (!_ccSnackbarHost || !document.body.contains(_ccSnackbarHost)) {
        _ccSnackbarHost = document.createElement('div');
        _ccSnackbarHost.className = 'm3-snackbar-host';
        _ccSnackbarHost.setAttribute('role', 'status');
        _ccSnackbarHost.setAttribute('aria-live', 'polite');
        document.body.appendChild(_ccSnackbarHost);
      }
      while (_ccSnackbarHost.children.length >= 2) {
        _ccSnackbarHost.removeChild(_ccSnackbarHost.firstChild);
      }
      const bar = document.createElement('div');
      bar.className = 'm3-snackbar';
      const msg = document.createElement('span');
      msg.textContent = String(message || '');
      bar.appendChild(msg);

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'm3-snackbar-action';
      btn.textContent = actionLabel || 'Dismiss';
      let timer = null;
      const closeBar = () => {
        if (timer) clearTimeout(timer);
        bar.classList.remove('is-visible');
        setTimeout(() => { if (bar.parentNode) bar.remove(); }, 220);
      };
      btn.addEventListener('click', () => {
        if (typeof onAction === 'function') onAction();
        closeBar();
      });
      bar.appendChild(btn);
      _ccSnackbarHost.appendChild(bar);
      requestAnimationFrame(() => bar.classList.add('is-visible'));
      timer = setTimeout(closeBar, 3800);
      return { close: closeBar };
    }

    /* ---------- Accessible Viewport-Clamped Tooltip Portal ---------- */
    (function initTooltips() {
      let tipEl = null;
      let activeEl = null;
      function ensureTip() {
        if (tipEl && document.body.contains(tipEl)) return tipEl;
        tipEl = document.createElement('div');
        tipEl.className = 'm3-tooltip';
        tipEl.setAttribute('role', 'tooltip');
        document.body.appendChild(tipEl);
        return tipEl;
      }
      function showTip(target) {
        const text = target && target.getAttribute('data-tooltip');
        if (!text) return;
        const tip = ensureTip();
        tip.textContent = text;
        tip.classList.add('is-visible');
        activeEl = target;
        const rect = target.getBoundingClientRect();
        const tRect = tip.getBoundingClientRect();
        const gap = 8;
        let pos = 'top';
        let top = rect.top - tRect.height - gap;
        if (top < 8) {
          top = rect.bottom + gap;
          pos = 'bottom';
        }
        const cx = rect.left + rect.width / 2;
        let left = cx - tRect.width / 2;
        const maxLeft = window.innerWidth - tRect.width - 8;
        if (left < 8) left = 8;
        if (left > maxLeft) left = Math.max(8, maxLeft);
        const arrowX = Math.max(12, Math.min(tRect.width - 12, cx - left));
        tip.setAttribute('data-pos', pos);
        tip.style.left = left + 'px';
        tip.style.top = top + 'px';
        tip.style.setProperty('--arrow-x', arrowX + 'px');
      }
      function hideTip() {
        if (tipEl) tipEl.classList.remove('is-visible');
        activeEl = null;
      }
      document.addEventListener('pointerenter', (e) => {
        const t = e.target && e.target.closest ? e.target.closest('[data-tooltip]') : null;
        if (t) showTip(t);
      }, true);
      document.addEventListener('pointerleave', (e) => {
        const t = e.target && e.target.closest ? e.target.closest('[data-tooltip]') : null;
        if (t && t === activeEl) hideTip();
      }, true);
      document.addEventListener('focusin', (e) => {
        const t = e.target && e.target.closest ? e.target.closest('[data-tooltip]') : null;
        if (t) showTip(t);
      });
      document.addEventListener('focusout', (e) => {
        if (e.target === activeEl) hideTip();
      });
      window.addEventListener('scroll', hideTip, { passive: true, capture: true });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') hideTip();
      });
    })();

    /* ---------- Unified Finder Mode Switch (Locate <-> Search All) ---------- */
    function switchFinderMode(modeKey) {
      const next = modeKey === 'directory' ? 'directory' : 'locate';
      activeFinderMode = next;
      const locatePane = document.getElementById('finder-pane-locate');
      const dirPane = document.getElementById('finder-pane-directory');
      if (locatePane) locatePane.hidden = (next !== 'locate');
      if (dirPane) dirPane.hidden = (next !== 'directory');
      document.querySelectorAll('[data-finder-mode]').forEach(btn => {
        const active = btn.getAttribute('data-finder-mode') === next;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      if (next === 'directory' && typeof loadDirectory === 'function') {
        const grid = document.getElementById('directory-grid');
        if (grid && !grid.children.length) loadDirectory(true);
      }
    }

    /* ---------- 6-View Workspace Router ---------- */
    function switchWorkspaceView(viewKey, opts) {
      const options = opts || {};
      const validViews = ['landing', 'finder', 'insights', 'elections', 'compare', 'methodology'];
      let requested = String(viewKey || '').toLowerCase();
      let finderSub = null;
      if (requested === 'locate') { requested = 'finder'; finderSub = 'locate'; }
      else if (requested === 'directory') { requested = 'finder'; finderSub = 'directory'; }

      const nextView = validViews.includes(requested) ? requested : 'landing';
      activeWorkspaceView = nextView;

      document.querySelectorAll('[data-workspace-view]').forEach(panel => {
        const isMatch = panel.getAttribute('data-workspace-view') === nextView;
        if (isMatch) {
          panel.hidden = false;
          panel.classList.add('is-active');
          panel.classList.remove('is-entering');
          if (!prefersReducedMotion()) {
            void panel.offsetWidth;
            panel.classList.add('is-entering');
          }
          if (typeof animateMetersAndCounts === 'function') {
            animateMetersAndCounts(panel);
          }
        } else {
          panel.hidden = true;
          panel.classList.remove('is-active', 'is-entering');
        }
      });

      if (nextView === 'finder' && finderSub) {
        switchFinderMode(finderSub);
      }

      document.querySelectorAll('.header-nav .nav-item[data-nav], .m3-rail-item[data-nav], .mobile-bottom-item[data-nav], .mobile-more-item[data-nav], .mobile-nav-item[data-nav]').forEach(el => {
        const navId = el.getAttribute('data-nav');
        if (navId === nextView) {
          el.setAttribute('aria-current', 'page');
          el.classList.add('is-active');
        } else {
          el.removeAttribute('aria-current');
          el.classList.remove('is-active');
        }
      });

      if (typeof renderCompareDockUI === 'function') {
        renderCompareDockUI();
      }
      if (nextView === 'insights' && typeof loadInsightsData === 'function' && !window._insightsLoadedOnce) {
        window._insightsLoadedOnce = true;
        loadInsightsData();
      }

      if (!options.skipHash && window.history && window.history.replaceState) {
        const nextHash = nextView === 'landing' ? '' : ('#' + nextView);
        const targetUrl = window.location.pathname + window.location.search + nextHash;
        window.history.replaceState(null, '', targetUrl);
      }

      if (!options.skipScroll) {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
      }
    }

    function resolveInitialWorkspaceFromHash() {
      const rawHash = (window.location.hash || '').replace(/^#/, '').toLowerCase();
      const map = {
        '': 'landing',
        'landing': 'landing',
        'home': 'landing',
        'finder': 'finder',
        'locate': 'locate',
        'hero-title': 'locate',
        'ladder-title': 'locate',
        'directory': 'directory',
        'section-directory': 'directory',
        'dir-title': 'directory',
        'insights': 'insights',
        'districts': 'insights',
        'section-insights': 'insights',
        'insights-title': 'insights',
        'elections': 'elections',
        'section-elections': 'elections',
        'compare': 'compare',
        'section-compare': 'compare',
        'compare-title': 'compare',
        'methodology': 'methodology',
        'section-methodology': 'methodology'
      };
      const initial = map[rawHash] || 'landing';
      switchWorkspaceView(initial, { skipHash: true, skipScroll: true });
    }
  `;
}
