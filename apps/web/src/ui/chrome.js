// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Global Chrome: Skip Link, Sticky Header, Navigation, Language & Theme Switchers, Footer
// Clean public-service navigation with glassmorphic pill and individual trust badges

import { BRAND_LOGO_SVG, getSvgIcon } from './icons.js';

export function renderHeader() {
  return `
  <a href="#main-content" class="skip-link" data-i18n="skip_to_main">મુખ્ય વિષય પર જાઓ (Skip to content)</a>

  <header class="site-header" id="site-header">
    <div class="header-inner">
      <div class="brand">
        ${BRAND_LOGO_SVG}
        <div class="brand-text">
          <h1 id="brand-title">ChuneChehre <span class="brand-sub">· ચૂંટેલા ચહેરા</span></h1>
          <p id="brand-desc" data-i18n="site_subtitle">ગુજરાતના ચૂંટાયેલા પ્રતિનિધિઓ વિશે સત્તાવાર જાહેર માહિતી</p>
        </div>
      </div>

      <div class="header-controls">
        <button type="button" id="theme-toggle" class="theme-btn" onclick="toggleTheme()" aria-label="Toggle light or dark theme" aria-pressed="false" title="Toggle theme">
          <span id="theme-icon-slot">${getSvgIcon('moon', 18)}</span>
        </button>
        <div class="lang-picker" role="group" aria-label="Language selector">
          <button type="button" class="lang-btn active" data-lang="gu" onclick="setLang('gu')" aria-pressed="true">ગુજરાતી</button>
          <button type="button" class="lang-btn" data-lang="hi" onclick="setLang('hi')" aria-pressed="false">हिन्दी</button>
          <button type="button" class="lang-btn" data-lang="en" onclick="setLang('en')" aria-pressed="false">English</button>
        </div>
        <button type="button" class="hamburger-btn" id="hamburger-btn" onclick="toggleMobileMenu()" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-nav-menu">
          <span class="hamburger-bar"></span>
          <span class="hamburger-bar"></span>
        </button>
      </div>

      <nav class="header-nav" id="header-nav-desktop" aria-label="Primary navigation">
        <div class="nav-pill">
          <a href="#hero-title" class="nav-item" data-nav="locate" onclick="navigateSection('locate', 'hero-title', event)" aria-current="page">
            ${getSvgIcon('mapPin', 15)}
            <span data-i18n="nav_locate">સેવક શોધો</span>
          </a>
          <a href="#section-insights" class="nav-item" data-nav="insights" onclick="navigateSection('insights', 'insights-title', event)">
            ${getSvgIcon('barChart', 15)}
            <span data-i18n="nav_insights">ગુજરાત નકશો</span>
          </a>
          <a href="#section-compare" class="nav-item" data-nav="compare" onclick="navigateSection('compare', 'compare-title', event)">
            ${getSvgIcon('compare', 15)}
            <span data-i18n="nav_compare">સરખામણી</span>
          </a>
          <a href="#section-elections" class="nav-item" data-nav="elections" onclick="navigateSection('elections', 'section-elections', event)">
            ${getSvgIcon('clock', 15)}
            <span data-i18n="nav_elections">ચૂંટણીઓ</span>
          </a>
          <a href="#dir-title" class="nav-item" data-nav="directory" onclick="navigateSection('directory', 'dir-title', event)">
            ${getSvgIcon('search', 15)}
            <span data-i18n="nav_directory">ડિરેક્ટરી</span>
          </a>
          <a href="#section-methodology" class="nav-item" data-nav="methodology" onclick="navigateSection('methodology', 'section-methodology', event)">
            ${getSvgIcon('shieldCheck', 15)}
            <span data-i18n="nav_methodology">પદ્ધતિ અને તટસ્થતા</span>
          </a>
          <button type="button" class="nav-item" onclick="openChangeLogModal()">
            ${getSvgIcon('fileText', 15)}
            <span data-i18n="nav_changelog">ફેરફાર લોગ</span>
          </button>
          <a href="/api/v1/export/politicians.json" target="_blank" rel="noopener noreferrer" class="nav-item">
            ${getSvgIcon('download', 15)}
            <span data-i18n="nav_export">ઓપન ડેટા</span>
          </a>
        </div>
      </nav>

      <nav class="mobile-nav-menu" id="mobile-nav-menu" aria-label="Mobile navigation" role="navigation" hidden>
        <a href="#hero-title" class="mobile-nav-item" data-nav="locate" onclick="navigateSection('locate', 'hero-title', event); toggleMobileMenu();" aria-current="page">
          ${getSvgIcon('mapPin', 18)}
          <span data-i18n="nav_locate">સેવક શોધો</span>
        </a>
        <a href="#section-insights" class="mobile-nav-item" data-nav="insights" onclick="navigateSection('insights', 'insights-title', event); toggleMobileMenu();">
          ${getSvgIcon('barChart', 18)}
          <span data-i18n="nav_insights">ગુજરાત નકશો</span>
        </a>
        <a href="#section-compare" class="mobile-nav-item" data-nav="compare" onclick="navigateSection('compare', 'compare-title', event); toggleMobileMenu();">
          ${getSvgIcon('compare', 18)}
          <span data-i18n="nav_compare">સરખામણી</span>
        </a>
        <a href="#section-elections" class="mobile-nav-item" data-nav="elections" onclick="navigateSection('elections', 'section-elections', event); toggleMobileMenu();">
          ${getSvgIcon('clock', 18)}
          <span data-i18n="nav_elections">ચૂંટણીઓ</span>
        </a>
        <a href="#dir-title" class="mobile-nav-item" data-nav="directory" onclick="navigateSection('directory', 'dir-title', event); toggleMobileMenu();">
          ${getSvgIcon('search', 18)}
          <span data-i18n="nav_directory">ડિરેક્ટરી</span>
        </a>
        <a href="#section-methodology" class="mobile-nav-item" data-nav="methodology" onclick="navigateSection('methodology', 'section-methodology', event); toggleMobileMenu();">
          ${getSvgIcon('shieldCheck', 18)}
          <span data-i18n="nav_methodology">પદ્ધતિ અને તટસ્થતા</span>
        </a>
        <div class="mobile-nav-divider"></div>
        <button type="button" class="mobile-nav-item" onclick="openChangeLogModal(); toggleMobileMenu();">
          ${getSvgIcon('fileText', 18)}
          <span data-i18n="nav_changelog">ફેરફાર લોગ</span>
        </button>
        <a href="/api/v1/export/politicians.json" target="_blank" rel="noopener noreferrer" class="mobile-nav-item">
          ${getSvgIcon('download', 18)}
          <span data-i18n="nav_export">ઓપન ડેટા</span>
        </a>
      </nav>
    </div>
  </header>

  <div class="trust-strip" aria-label="Official verification sources" role="region">
    <div class="trust-strip-inner">
      <span class="trust-pill">
        ${getSvgIcon('shieldCheck', 13)}
        <span data-i18n="trust_eci">ECI Verified</span>
      </span>
      <span class="trust-pill">
        ${getSvgIcon('shieldCheck', 13)}
        <span data-i18n="trust_gla">GLA Official</span>
      </span>
      <span class="trust-pill">
        ${getSvgIcon('lock', 13)}
        <span data-i18n="trust_privacy">Zero Trackers</span>
      </span>
      <span class="trust-pill">
        ${getSvgIcon('fileText', 13)}
        <span data-i18n="trust_open">Open Source</span>
      </span>
    </div>
  </div>`;
}

export function renderFooter() {
  return `
  <footer>
    <div class="footer-inner">
      <div>
        <h3 data-i18n="footer_about_title">ChuneChehre (ચૂંટેલા ચહેરા)</h3>
        <p data-i18n="footer_about_p1">ગુજરાત રાજ્ય - પ્રથમ તબક્કો (Phase 1 launch). ખુલ્લી, વિશ્વસનીય અને તટસ્થ લોકશાહી જાગૃતિ માટે સમર્પિત.</p>
        <p class="footer-meta">Open Source under AGPL-3.0 · Zero Trackers · Zero Cookies.</p>
      </div>
      <div>
        <h3 data-i18n="footer_nav_title">ઝડપી લિંક્સ (Navigation)</h3>
        <ul class="footer-links">
          <li><a href="#hero-title" data-i18n="footer_nav_locate">સેવક શોધો</a></li>
          <li><a href="#section-insights" data-i18n="nav_insights">ગુજરાત નકશો</a></li>
          <li><a href="#section-compare" data-i18n="nav_compare">સરખામણી</a></li>
          <li><a href="#section-elections" data-i18n="nav_elections">ચૂંટણીઓ (Elections)</a></li>
          <li><a href="#dir-title" data-i18n="footer_nav_dir">પ્રતિનિધિ ડિરેક્ટરી</a></li>
          <li><a href="#section-methodology" data-i18n="nav_methodology">તટસ્થતા અને પદ્ધતિ (Methodology)</a></li>
          <li><button type="button" class="footer-link-btn" onclick="openChangeLogModal()" data-i18n="nav_changelog">ફેરફાર લોગ (Change Log)</button></li>
          <li><a href="/api/v1/export/politicians.json" target="_blank" rel="noopener noreferrer" data-i18n="export_data_btn">ઓપન ડેટા (JSON Export)</a></li>
          <li><a href="/api/openapi.json" target="_blank" rel="noopener noreferrer" data-i18n="footer_nav_api">OpenAPI દસ્તાવેજીકરણ (API)</a></li>
          <li><button type="button" class="footer-link-btn" onclick="openCorrectionModal()" data-i18n="footer_nav_reply">ભૂલ સુધારો / Right of Reply</button></li>
        </ul>
      </div>
      <div>
        <h3 data-i18n="footer_sources_title">સત્તાવાર સ્રોતો (Primary Sources)</h3>
        <ul class="footer-links">
          <li><a href="https://results.eci.gov.in" target="_blank" rel="noopener noreferrer"><span data-i18n="footer_src_eci">ભારતનું ચૂંટણી પંચ (ECI)</span> ${getSvgIcon('externalLink', 14)}</a></li>
          <li><a href="https://gla.gujarat.gov.in" target="_blank" rel="noopener noreferrer"><span data-i18n="footer_src_gla">ગુજરાત વિધાનસભા (GLA)</span> ${getSvgIcon('externalLink', 14)}</a></li>
          <li><a href="https://sansad.in" target="_blank" rel="noopener noreferrer"><span data-i18n="footer_src_sansad">ભારતીય સંસદ (Digital Sansad)</span> ${getSvgIcon('externalLink', 14)}</a></li>
          <li><a href="https://affidavitarchive.nic.in" target="_blank" rel="noopener noreferrer"><span data-i18n="footer_src_affidavit">એફિડેવિટ પોર્ટલ (Form 26)</span> ${getSvgIcon('externalLink', 14)}</a></li>
        </ul>
      </div>
    </div>
  </footer>`;
}
