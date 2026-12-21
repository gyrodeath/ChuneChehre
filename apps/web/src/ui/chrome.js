// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Global Shell Chrome: M3 88px Navigation Rail (Desktop >=768px), Compact Top Utility Bar,
// Fixed Bottom Navigation Bar + More Sheet (Mobile <768px), and Quiet Verification Footer.

import { BRAND_LOGO_SVG, getSvgIcon } from './icons.js';

export function renderHeader(opts = {}) {
  const isSubpage = Boolean(opts.isSubpage);
  const activeLang = opts.routeLang || 'en';
  const navHref = (view, fallbackId) => (isSubpage ? `/#${view}` : `#${fallbackId}`);
  const navClick = (view, fallbackId) => (isSubpage ? '' : ` onclick="navigateSection('${view}', '${fallbackId}', event)"`);
  const moreNavClick = (view, fallbackId) => (isSubpage ? ' onclick="toggleMobileMenu()"' : ` onclick="navigateSection('${view}', '${fallbackId}', event); toggleMobileMenu();"`);
  const isActiveView = (view) => (!isSubpage && view === 'landing');

  const railItems = [
    { view: 'landing', target: 'landing-title', icon: 'home', i18n: 'nav_home', label: 'Home' },
    { view: 'finder', target: 'hero-title', icon: 'search', i18n: 'nav_finder', label: 'Finder' },
    { view: 'insights', target: 'insights-title', icon: 'map', i18n: 'nav_insights', label: 'Districts' },
    { view: 'elections', target: 'section-elections', icon: 'clock', i18n: 'nav_elections', label: 'Elections' },
    { view: 'compare', target: 'compare-title', icon: 'compare', i18n: 'nav_compare', label: 'Compare' },
    { view: 'methodology', target: 'section-methodology', icon: 'book', i18n: 'nav_method_short', label: 'Method' }
  ];

  const mobilePrimaryItems = railItems.slice(0, 4);

  return `
  <a href="#main-content" class="skip-link" data-i18n="skip_to_main">Skip to main content</a>

  <!-- Desktop 88px Material 3 Navigation Rail (>= 768px) -->
  <aside class="site-header m3-rail" id="site-header" aria-label="Primary navigation">
    <a href="${isSubpage ? '/' : '#landing'}" class="m3-rail-brand"${isSubpage ? '' : ` onclick="navigateSection('landing', 'landing-title', event)"`} aria-label="ChuneChehre Home">
      <span class="m3-rail-brand-mark">${BRAND_LOGO_SVG}</span>
    </a>

    <nav class="header-nav m3-rail-nav" id="header-nav-desktop" aria-label="Primary navigation">
      ${railItems.map((it) => `
        <a href="${navHref(it.view, it.target)}" class="nav-item m3-rail-item${isActiveView(it.view) ? ' is-active' : ''}" data-nav="${it.view}"${navClick(it.view, it.target)}${isActiveView(it.view) ? ' aria-current="page"' : ''}>
          <span class="m3-rail-pill">${getSvgIcon(it.icon, 20)}</span>
          <span class="m3-rail-label" data-i18n="${it.i18n}">${it.label}</span>
        </a>`).join('')}
    </nav>

    <div class="m3-rail-footer">
      <button type="button" id="theme-toggle" class="theme-btn m3-theme-btn" onclick="toggleTheme()" aria-label="Switch to light theme" aria-pressed="true" data-tooltip="Switch to light theme" title="Switch to light theme">
        <span id="theme-icon-slot">${getSvgIcon('sun', 20)}</span>
      </button>
    </div>
  </aside>

  <!-- Compact Top Utility Bar -->
  <header class="m3-top-utils" id="m3-top-utils">
    <a href="${isSubpage ? '/' : '#landing'}" class="brand m3-brand-lockup"${isSubpage ? '' : ` onclick="navigateSection('landing', 'landing-title', event)"`}>
      <span class="m3-top-brand-mark">${BRAND_LOGO_SVG}</span>
      <span class="brand-text m3-brand-lockup-text">
        <span id="brand-title" class="m3-brand-name">ChuneChehre</span>
        <span id="brand-desc" class="m3-brand-sub" data-i18n="site_subtitle">Official public information on Gujarat's elected representatives</span>
      </span>
    </a>

    <div class="header-controls m3-top-utils-right">
      <div class="lang-picker m3-lang-switch" role="group" aria-label="Language selector">
        <button type="button" class="lang-btn m3-lang-btn${activeLang === 'en' ? ' active is-active' : ''}" data-lang="en" onclick="setLang('en')" aria-pressed="${activeLang === 'en' ? 'true' : 'false'}" aria-label="English" title="English">EN</button>
        <button type="button" class="lang-btn m3-lang-btn${activeLang === 'gu' ? ' active is-active' : ''}" data-lang="gu" onclick="setLang('gu')" aria-pressed="${activeLang === 'gu' ? 'true' : 'false'}" aria-label="ગુજરાતી" title="ગુજરાતી">ગુ</button>
        <button type="button" class="lang-btn m3-lang-btn${activeLang === 'hi' ? ' active is-active' : ''}" data-lang="hi" onclick="setLang('hi')" aria-pressed="${activeLang === 'hi' ? 'true' : 'false'}" aria-label="हिन्दी" title="हिन्दी">हि</button>
      </div>
    </div>
  </header>

  <!-- Mobile Fixed Bottom Navigation Bar (< 768px) -->
  <nav class="mobile-bottom-nav" id="mobile-bottom-nav" aria-label="Mobile navigation">
    ${mobilePrimaryItems.map((it) => `
      <a href="${navHref(it.view, it.target)}" class="mobile-nav-item m3-bottom-item${isActiveView(it.view) ? ' is-active' : ''}" data-nav="${it.view}"${navClick(it.view, it.target)}${isActiveView(it.view) ? ' aria-current="page"' : ''}>
        <span class="m3-bottom-pill">${getSvgIcon(it.icon, 20)}</span>
        <span class="m3-bottom-label" data-i18n="${it.i18n}">${it.label}</span>
      </a>`).join('')}
    <button type="button" class="hamburger-btn m3-bottom-item" id="hamburger-btn" onclick="toggleMobileMenu()" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav-menu">
      <span class="m3-bottom-pill">${getSvgIcon('moreHorizontal', 20)}</span>
      <span class="m3-bottom-label" data-i18n="nav_more">More</span>
    </button>
  </nav>

  <!-- Mobile More Sheet Backdrop & Drawer -->
  <div class="mobile-more-backdrop" id="mobile-more-backdrop" hidden onclick="toggleMobileMenu()" aria-hidden="true"></div>
  <nav class="mobile-nav-menu mobile-more-sheet" id="mobile-nav-menu" aria-label="More navigation" role="dialog" aria-modal="true" hidden>
    <div class="m3-sheet-handle" aria-hidden="true"></div>
    <div class="mobile-more-head">
      <span class="mobile-more-title" data-i18n="nav_more">More</span>
      <button type="button" class="icon-close-btn" onclick="toggleMobileMenu()" aria-label="Close">
        ${getSvgIcon('xMark', 18)}
      </button>
    </div>
    <div class="mobile-more-list">
      <a href="${navHref('compare', 'compare-title')}" class="mobile-nav-item mobile-more-row" data-nav="compare"${moreNavClick('compare', 'compare-title')}>
        <span class="mobile-more-icon">${getSvgIcon('compare', 19)}</span>
        <span data-i18n="nav_compare">Compare</span>
        <span class="mobile-more-chev">${getSvgIcon('chevronRight', 16)}</span>
      </a>
      <a href="${navHref('methodology', 'section-methodology')}" class="mobile-nav-item mobile-more-row" data-nav="methodology"${moreNavClick('methodology', 'section-methodology')}>
        <span class="mobile-more-icon">${getSvgIcon('book', 19)}</span>
        <span data-i18n="nav_methodology">Methodology</span>
        <span class="mobile-more-chev">${getSvgIcon('chevronRight', 16)}</span>
      </a>
      <button type="button" class="mobile-nav-item mobile-more-row" onclick="toggleTheme(); toggleMobileMenu();">
        <span class="mobile-more-icon" id="mobile-theme-icon-slot">${getSvgIcon('sun', 19)}</span>
        <span id="mobile-theme-label" data-i18n="toggle_theme_lbl">Switch light / dark theme</span>
      </button>
      <div class="mobile-nav-divider"></div>
      ${isSubpage ? '' : `<button type="button" class="mobile-nav-item mobile-more-row" onclick="openChangeLogModal(); toggleMobileMenu();">
        <span class="mobile-more-icon">${getSvgIcon('fileText', 19)}</span>
        <span data-i18n="nav_changelog">Change Log</span>
      </button>`}
      <a href="/api/v1/export/politicians.json" target="_blank" rel="noopener noreferrer" class="mobile-nav-item mobile-more-row">
        <span class="mobile-more-icon">${getSvgIcon('download', 19)}</span>
        <span data-i18n="nav_export">Open Data</span>
      </a>
    </div>
  </nav>`;
}

export function renderFooter(opts = {}) {
  const isSubpage = Boolean(opts.isSubpage);
  const linkHref = (view, fallbackId) => (isSubpage ? `/#${view}` : `#${fallbackId}`);
  const linkClick = (view, fallbackId) => (isSubpage ? '' : ` onclick="navigateSection('${view}', '${fallbackId}', event)"`);

  return `
  <footer class="site-footer">
    <div class="footer-trust-row" role="region" aria-label="Verification and privacy standards">
      <span class="footer-trust-item">${getSvgIcon('shieldCheck', 14)} <span data-i18n="trust_eci">ECI Verified</span></span>
      <span class="footer-trust-item">${getSvgIcon('landmark', 14)} <span data-i18n="src_sec_gujarat">SEC Gujarat</span></span>
      <span class="footer-trust-item">${getSvgIcon('fileText', 14)} <span>Form 26</span></span>
      <span class="footer-trust-item">${getSvgIcon('lock', 14)} <span>DPDP Act 2023</span></span>
      <span class="footer-trust-item">${getSvgIcon('checkCircle', 14)} <span data-i18n="trust_privacy">Zero Trackers</span></span>
      <span class="footer-trust-item">${getSvgIcon('book', 14)} <span data-i18n="trust_open">Open Source AGPL-3.0</span></span>
    </div>

    <div class="footer-inner">
      <div>
        <h3 data-i18n="footer_about_title">ChuneChehre</h3>
        <p data-i18n="footer_about_p1">Gujarat State Launch Edition — dedicated to open, verified, and non-partisan democratic information.</p>
        <p class="footer-meta" data-i18n="footer_open_meta">Open Source under AGPL-3.0, Zero Trackers, Zero Cookies.</p>
      </div>
      <div>
        <h3 data-i18n="footer_nav_title">Navigation Links</h3>
        <ul class="footer-links">
          <li><a href="${linkHref('landing', 'landing-title')}"${linkClick('landing', 'landing-title')} data-i18n="nav_home">Home</a></li>
          <li><a href="${linkHref('finder', 'hero-title')}"${linkClick('finder', 'hero-title')} data-i18n="nav_finder">Politician Finder</a></li>
          <li><a href="${linkHref('insights', 'insights-title')}"${linkClick('insights', 'insights-title')} data-i18n="nav_insights">Districts</a></li>
          <li><a href="${linkHref('elections', 'section-elections')}"${linkClick('elections', 'section-elections')} data-i18n="nav_elections">Elections</a></li>
          <li><a href="${linkHref('compare', 'compare-title')}"${linkClick('compare', 'compare-title')} data-i18n="nav_compare">Compare</a></li>
          <li><a href="/methodology" data-i18n="nav_methodology">Methodology</a></li>
          ${isSubpage ? '' : `<li><button type="button" class="footer-link-btn" onclick="openChangeLogModal()" data-i18n="nav_changelog">Change Log</button></li>`}
          <li><a href="/api/v1/export/politicians.json" target="_blank" rel="noopener noreferrer" data-i18n="export_data_btn">Open Data (JSON Export)</a></li>
          <li><a href="/api/openapi.json" target="_blank" rel="noopener noreferrer" data-i18n="footer_nav_api">OpenAPI Documentation</a></li>
          ${isSubpage ? '' : `<li><button type="button" class="footer-link-btn" onclick="openCorrectionModal()" data-i18n="footer_nav_reply">Report Error / Right of Reply</button></li>`}
        </ul>
      </div>
      <div>
        <h3 data-i18n="footer_sources_title">Official Primary Sources</h3>
        <ul class="footer-links">
          <li><a href="https://results.eci.gov.in" target="_blank" rel="noopener noreferrer"><span data-i18n="footer_src_eci">Election Commission of India (ECI)</span> ${getSvgIcon('externalLink', 14)}</a></li>
          <li><a href="https://gla.gujarat.gov.in" target="_blank" rel="noopener noreferrer"><span data-i18n="footer_src_gla">Gujarat Legislative Assembly (GLA)</span> ${getSvgIcon('externalLink', 14)}</a></li>
          <li><a href="https://sansad.in" target="_blank" rel="noopener noreferrer"><span data-i18n="footer_src_sansad">Parliament of India (Digital Sansad)</span> ${getSvgIcon('externalLink', 14)}</a></li>
          <li><a href="https://affidavitarchive.nic.in" target="_blank" rel="noopener noreferrer"><span data-i18n="footer_src_affidavit">ECI Affidavit Archive (Form 26)</span> ${getSvgIcon('externalLink', 14)}</a></li>
        </ul>
      </div>
    </div>
  </footer>`;
}
