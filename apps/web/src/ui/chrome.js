// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Global Chrome: Gazette of India Double-Rule Masthead, Workspace Tabs, Language & Theme Switchers, Footer

import { BRAND_LOGO_SVG, getSvgIcon } from './icons.js';

export function renderHeader(opts = {}) {
  const isSubpage = Boolean(opts.isSubpage);
  const activeLang = opts.routeLang || 'en';
  const navHref = (view, fallbackId) => (isSubpage ? `/#${view}` : `#${fallbackId}`);
  const navClick = (view, fallbackId) => (isSubpage ? '' : ` onclick="navigateSection('${view}', '${fallbackId}', event)"`);
  const mobileNavClick = (view, fallbackId) => (isSubpage ? ' onclick="toggleMobileMenu()"' : ` onclick="navigateSection('${view}', '${fallbackId}', event); toggleMobileMenu();"`);

  return `
  <a href="#main-content" class="skip-link" data-i18n="skip_to_main">Skip to main content</a>

  <header class="site-header" id="site-header">
    <div class="gazette-edition-bar" aria-label="Official verification sources" role="region">
      <div class="gazette-edition-inner">
        <span class="edition-seal-tag">
          ${getSvgIcon('landmark', 13)}
          <span data-i18n="gazette_edition_lbl">Gujarat Public Representative Registry</span>
        </span>
        <div class="gazette-edition-sources">
          <span class="edition-item">${getSvgIcon('shieldCheck', 13)} <span data-i18n="trust_eci">ECI Verified</span></span>
          <span class="edition-item">${getSvgIcon('shieldCheck', 13)} <span data-i18n="trust_gla">GLA Official</span></span>
          <span class="edition-item">${getSvgIcon('lock', 13)} <span data-i18n="trust_privacy">Zero Trackers</span></span>
          <span class="edition-item">${getSvgIcon('fileText', 13)} <span data-i18n="trust_open">Open Source</span></span>
        </div>
      </div>
    </div>

    <div class="header-inner">
      <div class="masthead-top">
        <a href="/" class="brand">
          ${BRAND_LOGO_SVG}
          <div class="brand-text">
            <h1 id="brand-title">ChuneChehre <span class="brand-sub" data-i18n="brand_sub_tag">Gujarat Registry</span></h1>
            <p id="brand-desc" data-i18n="site_subtitle">Official public information on Gujarat's elected representatives</p>
          </div>
        </a>

        <div class="header-controls">
          <button type="button" id="theme-toggle" class="theme-btn" onclick="toggleTheme()" aria-label="Toggle light or dark theme" aria-pressed="false" title="Toggle theme">
            <span id="theme-icon-slot">${getSvgIcon('moon', 18)}</span>
          </button>
          <div class="lang-picker" role="group" aria-label="Language selector">
            <button type="button" class="lang-btn${activeLang === 'en' ? ' active' : ''}" data-lang="en" onclick="setLang('en')" aria-pressed="${activeLang === 'en' ? 'true' : 'false'}">English</button>
            <button type="button" class="lang-btn${activeLang === 'gu' ? ' active' : ''}" data-lang="gu" onclick="setLang('gu')" aria-pressed="${activeLang === 'gu' ? 'true' : 'false'}">ગુજરાતી</button>
            <button type="button" class="lang-btn${activeLang === 'hi' ? ' active' : ''}" data-lang="hi" onclick="setLang('hi')" aria-pressed="${activeLang === 'hi' ? 'true' : 'false'}">हिन्दी</button>
          </div>
          <button type="button" class="hamburger-btn" id="hamburger-btn" onclick="toggleMobileMenu()" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav-menu">
            <span class="hamburger-bar"></span>
            <span class="hamburger-bar"></span>
          </button>
        </div>
      </div>

      <nav class="header-nav" id="header-nav-desktop" aria-label="Primary navigation">
        <div class="workspace-tabs">
          <a href="${navHref('locate', 'hero-title')}" class="nav-item" data-nav="locate"${navClick('locate', 'hero-title')}${isSubpage ? '' : ' aria-current="page"'}>
            ${getSvgIcon('mapPin', 15)}
            <span data-i18n="nav_locate">Locate</span>
          </a>
          <a href="${navHref('insights', 'section-insights')}" class="nav-item" data-nav="insights"${navClick('insights', 'insights-title')}>
            ${getSvgIcon('barChart', 15)}
            <span data-i18n="nav_insights">Districts</span>
          </a>
          <a href="${navHref('elections', 'section-elections')}" class="nav-item" data-nav="elections"${navClick('elections', 'section-elections')}>
            ${getSvgIcon('clock', 15)}
            <span data-i18n="nav_elections">Elections</span>
          </a>
          <a href="${navHref('compare', 'section-compare')}" class="nav-item" data-nav="compare"${navClick('compare', 'compare-title')}>
            ${getSvgIcon('compare', 15)}
            <span data-i18n="nav_compare">Compare</span>
          </a>
          <a href="${navHref('directory', 'section-directory')}" class="nav-item" data-nav="directory"${navClick('directory', 'dir-title')}>
            ${getSvgIcon('search', 15)}
            <span data-i18n="nav_directory">Directory</span>
          </a>
          <a href="${navHref('methodology', 'section-methodology')}" class="nav-item" data-nav="methodology"${navClick('methodology', 'section-methodology')}>
            ${getSvgIcon('shieldCheck', 15)}
            <span data-i18n="nav_methodology">Methodology</span>
          </a>
        </div>
        <div class="workspace-utilities">
          ${isSubpage ? '' : `<button type="button" class="nav-utility" onclick="openChangeLogModal()">
            ${getSvgIcon('fileText', 14)}
            <span data-i18n="nav_changelog">Change Log</span>
          </button>`}
          <a href="/api/v1/export/politicians.json" target="_blank" rel="noopener noreferrer" class="nav-utility">
            ${getSvgIcon('download', 14)}
            <span data-i18n="nav_export">Open Data</span>
          </a>
        </div>
      </nav>

      <nav class="mobile-nav-menu" id="mobile-nav-menu" aria-label="Mobile navigation" role="navigation" hidden>
        <a href="${navHref('locate', 'hero-title')}" class="mobile-nav-item" data-nav="locate"${mobileNavClick('locate', 'hero-title')}${isSubpage ? '' : ' aria-current="page"'}>
          ${getSvgIcon('mapPin', 18)}
          <span data-i18n="nav_locate">Locate</span>
        </a>
        <a href="${navHref('insights', 'section-insights')}" class="mobile-nav-item" data-nav="insights"${mobileNavClick('insights', 'insights-title')}>
          ${getSvgIcon('barChart', 18)}
          <span data-i18n="nav_insights">Districts</span>
        </a>
        <a href="${navHref('elections', 'section-elections')}" class="mobile-nav-item" data-nav="elections"${mobileNavClick('elections', 'section-elections')}>
          ${getSvgIcon('clock', 18)}
          <span data-i18n="nav_elections">Elections</span>
        </a>
        <a href="${navHref('compare', 'section-compare')}" class="mobile-nav-item" data-nav="compare"${mobileNavClick('compare', 'compare-title')}>
          ${getSvgIcon('compare', 18)}
          <span data-i18n="nav_compare">Compare</span>
        </a>
        <a href="${navHref('directory', 'section-directory')}" class="mobile-nav-item" data-nav="directory"${mobileNavClick('directory', 'dir-title')}>
          ${getSvgIcon('search', 18)}
          <span data-i18n="nav_directory">Directory</span>
        </a>
        <a href="${navHref('methodology', 'section-methodology')}" class="mobile-nav-item" data-nav="methodology"${mobileNavClick('methodology', 'section-methodology')}>
          ${getSvgIcon('shieldCheck', 18)}
          <span data-i18n="nav_methodology">Methodology</span>
        </a>
        <div class="mobile-nav-divider"></div>
        ${isSubpage ? '' : `<button type="button" class="mobile-nav-item" onclick="openChangeLogModal(); toggleMobileMenu();">
          ${getSvgIcon('fileText', 18)}
          <span data-i18n="nav_changelog">Change Log</span>
        </button>`}
        <a href="/api/v1/export/politicians.json" target="_blank" rel="noopener noreferrer" class="mobile-nav-item">
          ${getSvgIcon('download', 18)}
          <span data-i18n="nav_export">Open Data</span>
        </a>
      </nav>
    </div>
  </header>`;
}

export function renderFooter(opts = {}) {
  const isSubpage = Boolean(opts.isSubpage);
  const linkHref = (view, fallbackId) => (isSubpage ? `/#${view}` : `#${fallbackId}`);
  const linkClick = (view, fallbackId) => (isSubpage ? '' : ` onclick="navigateSection('${view}', '${fallbackId}', event)"`);

  return `
  <footer>
    <div class="footer-inner">
      <div>
        <h3 data-i18n="footer_about_title">ChuneChehre</h3>
        <p data-i18n="footer_about_p1">Gujarat State Launch Edition — dedicated to open, verified, and non-partisan democratic information.</p>
        <p class="footer-meta" data-i18n="footer_open_meta">Open Source under AGPL-3.0, Zero Trackers, Zero Cookies.</p>
      </div>
      <div>
        <h3 data-i18n="footer_nav_title">Navigation Links</h3>
        <ul class="footer-links">
          <li><a href="${linkHref('locate', 'hero-title')}"${linkClick('locate', 'hero-title')} data-i18n="footer_nav_locate">Locate Representative</a></li>
          <li><a href="${linkHref('insights', 'section-insights')}"${linkClick('insights', 'insights-title')} data-i18n="nav_insights">Districts</a></li>
          <li><a href="${linkHref('elections', 'section-elections')}"${linkClick('elections', 'section-elections')} data-i18n="nav_elections">Elections</a></li>
          <li><a href="${linkHref('compare', 'section-compare')}"${linkClick('compare', 'compare-title')} data-i18n="nav_compare">Compare</a></li>
          <li><a href="${linkHref('directory', 'section-directory')}"${linkClick('directory', 'dir-title')} data-i18n="footer_nav_dir">Politicians Directory</a></li>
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
