// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Disciplined Material 3 Motion Controller:
// Bounded pointer ink ripples, shared-axis workspace view switching, and reduced-motion guard.

export function getMotionClientScript() {
  return `
    let activeWorkspaceView = 'locate';

    function prefersReducedMotion() {
      return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    function triggerM3Ripple(el, clientX, clientY) {
      if (!el || prefersReducedMotion()) return;
      if (el.disabled || el.getAttribute('aria-disabled') === 'true') return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const size = Math.max(rect.width, rect.height) * 2.15;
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
        '.btn-compare-toggle', '.btn-source-pop', '.btn-view-all-cases',
        '.tab-btn', '.lang-btn', '.theme-btn', '.hamburger-btn', '.icon-close-btn',
        '.quick-pick-chip', '.district-tile', '.cases-filter-chip',
        '.profile-tab-btn', '.pilot-btn',
        '.header-nav .nav-item', '.header-nav .nav-utility', '.mobile-nav-item'
      ].join(',');

      document.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        const target = e.target && e.target.closest ? e.target.closest(selector) : null;
        if (target) triggerM3Ripple(target, e.clientX, e.clientY);
      }, { passive: true });
    })();

    function switchWorkspaceView(viewKey, opts) {
      const options = opts || {};
      const validViews = ['locate', 'insights', 'elections', 'compare', 'directory', 'methodology'];
      const nextView = validViews.includes(viewKey) ? viewKey : 'locate';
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

      document.querySelectorAll('.header-nav .nav-item[data-nav], .mobile-nav-item[data-nav]').forEach(el => {
        if (el.getAttribute('data-nav') === nextView) el.setAttribute('aria-current', 'page');
        else el.removeAttribute('aria-current');
      });

      if (nextView === 'locate' && typeof updateTabIndicator === 'function') {
        requestAnimationFrame(updateTabIndicator);
      }
      if (typeof renderCompareDockUI === 'function') {
        renderCompareDockUI();
      }

      if (!options.skipHash && window.history && window.history.replaceState) {
        const nextHash = nextView === 'locate' ? '' : ('#' + nextView);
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
        'locate': 'locate',
        'hero-title': 'locate',
        'ladder-title': 'locate',
        'insights': 'insights',
        'section-insights': 'insights',
        'insights-title': 'insights',
        'elections': 'elections',
        'section-elections': 'elections',
        'compare': 'compare',
        'section-compare': 'compare',
        'compare-title': 'compare',
        'directory': 'directory',
        'section-directory': 'directory',
        'dir-title': 'directory',
        'methodology': 'methodology',
        'section-methodology': 'methodology'
      };
      const initial = map[rawHash] || 'locate';
      switchWorkspaceView(initial, { skipHash: true, skipScroll: true });
    }
  `;
}
