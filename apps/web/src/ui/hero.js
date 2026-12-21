// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Hybrid Material 3 Entry:
// 1. renderLandingSection() — Civic Quiet centered hero, zero quick-pick chips, compact scope KPIs,
//    live SVG chart stage (populated from /api/v1/insights), and serene tool list.
// 2. renderHeroSection() — Area Lookup inside the Unified Politician Finder view.

import { BRAND_LOGO_SVG, GUJARAT_OUTLINE_SVG, getSvgIcon } from './icons.js';

export function renderLandingSection() {
  const toolRows = [
    { view: 'insights', icon: 'map', titleKey: 'nav_insights', title: 'Districts', descKey: 'landing_tool_districts', desc: 'Interactive 34-district cartogram with constituency lists and reservation tags.' },
    { view: 'elections', icon: 'clock', titleKey: 'nav_elections', title: 'Elections', descKey: 'landing_tool_elections', desc: 'Schedules, turnout, SVG vote-share bars, and ranked candidate ledgers.' },
    { view: 'compare', icon: 'compare', titleKey: 'nav_compare', title: 'Compare', descKey: 'landing_tool_compare', desc: 'Equal-weight side-by-side records for any two Gujarat representatives.' },
    { view: 'methodology', icon: 'book', titleKey: 'nav_methodology', title: 'Methodology', descKey: 'landing_tool_methodology', desc: 'Neutrality charter, 9-stage legal taxonomy, change log, and open data.' }
  ];

  return `
    <div class="m3-landing-shell">
      <!-- Serene Centered Hero Card -->
      <section class="m3-landing-hero" aria-labelledby="landing-title">
        <div class="m3-landing-emblem" aria-hidden="true">${BRAND_LOGO_SVG}</div>
        <span class="m3-eyebrow" data-i18n="gazette_edition_lbl">Gujarat Public Representative Registry</span>
        <h1 id="landing-title" class="m3-landing-title" data-i18n="landing_hero_title">Calm, verified records for every seat in Gujarat.</h1>
        <p class="m3-landing-lead" data-i18n="landing_hero_lead">Explore sitting legislators, declared Form 26 affidavits, local bodies, and certified election results across all 34 districts — sourced neutrally from official public records.</p>
        <div class="m3-landing-actions">
          <button type="button" class="btn-primary m3-btn-lg" onclick="switchWorkspaceView('finder')">
            ${getSvgIcon('search', 18)}
            <span data-i18n="landing_cta_primary">Find Your Representatives</span>
          </button>
          <button type="button" class="btn-text m3-btn-lg" onclick="switchWorkspaceView('methodology')">
            <span data-i18n="landing_cta_secondary">Methodology &amp; Sources</span>
            ${getSvgIcon('arrowRight', 16)}
          </button>
        </div>
      </section>

      <!-- Gujarat Civic Scope (populated live from /api/v1/insights via renderLandingScopeWidgets) -->
      <section class="m3-landing-scope" aria-labelledby="landing-scope-title">
        <div class="m3-section-head-centered">
          <span class="m3-eyebrow" data-i18n="landing_scope_kicker">01 / Gujarat Civic Scope</span>
          <h2 id="landing-scope-title" class="section-heading" data-i18n="landing_scope_title">One registry across every tier of representation</h2>
          <p class="m3-section-sub" data-i18n="landing_scope_sub">Live figures from the verified Gujarat snapshot covering state, parliamentary, and local bodies — including Vav-Tharad (34th district, Oct 2025).</p>
        </div>

        <div id="landing-scope-kpis" class="m3-landing-kpis" aria-live="polite">
          <div class="skeleton skeleton-card" style="min-height:92px;"></div>
          <div class="skeleton skeleton-card" style="min-height:92px;"></div>
          <div class="skeleton skeleton-card" style="min-height:92px;"></div>
          <div class="skeleton skeleton-card" style="min-height:92px;"></div>
          <div class="skeleton skeleton-card" style="min-height:92px;"></div>
        </div>

        <div id="landing-scope-charts" class="m3-landing-charts" aria-live="polite">
          <div class="skeleton skeleton-card" style="min-height:220px;"></div>
          <div class="skeleton skeleton-card" style="min-height:220px;"></div>
        </div>
      </section>

      <!-- Dedicated Tools Directory List (clean M3 rows, zero SaaS 3-col slop) -->
      <section class="m3-landing-tools" aria-labelledby="landing-tools-title">
        <div class="m3-section-head-centered">
          <span class="m3-eyebrow" data-i18n="landing_tools_kicker">02 / Explore the Registry</span>
          <h2 id="landing-tools-title" class="section-heading" data-i18n="landing_tools_title">Dedicated tools, one calm surface</h2>
        </div>

        <div class="m3-nav-list" role="list">
          ${toolRows.map((row) => `
            <button type="button" class="m3-nav-list-row" role="listitem" onclick="switchWorkspaceView('${row.view}')">
              <span class="m3-nav-list-icon">${getSvgIcon(row.icon, 20)}</span>
              <span class="m3-nav-list-body">
                <span class="m3-nav-list-title" data-i18n="${row.titleKey}">${row.title}</span>
                <span class="m3-nav-list-desc" data-i18n="${row.descKey}">${row.desc}</span>
              </span>
              <span class="m3-nav-list-chev">${getSvgIcon('chevronRight', 18)}</span>
            </button>`).join('')}
        </div>
      </section>
    </div>`;
}

export function renderHeroSection() {
  return `
    <section class="hero m3-finder-locate" aria-labelledby="hero-title">
      ${GUJARAT_OUTLINE_SVG}
      <div class="hero-content">
        <h2 id="hero-title" data-i18n="hero_title">Locate Your Sevak</h2>
        <p id="hero-desc" class="hero-desc" data-i18n="hero_desc">View elected representatives across every tier of government for your area, along with verified affidavits and election records.</p>

        <div class="tabs-shell">
          <div class="tabs m3-segmented" role="tablist" aria-label="Locate modes">
            <button type="button" class="tab-btn m3-seg-btn active" role="tab" aria-selected="true" id="tab-drop" onclick="switchMode('dropdown')">
              ${getSvgIcon('mapPin', 16)}
              <span data-i18n="tab_dropdown">Select Constituency</span>
            </button>
            <button type="button" class="tab-btn m3-seg-btn" role="tab" aria-selected="false" id="tab-mc" onclick="switchMode('mc')">
              ${getSvgIcon('building', 16)}
              <span data-i18n="tab_mc">Corporation &amp; Ward</span>
            </button>
            <button type="button" class="tab-btn m3-seg-btn" role="tab" aria-selected="false" id="tab-pin" onclick="switchMode('pincode')">
              ${getSvgIcon('mailbox', 16)}
              <span data-i18n="tab_pincode">PIN Code</span>
            </button>
            <button type="button" class="tab-btn m3-seg-btn" role="tab" aria-selected="false" id="tab-geo" onclick="switchMode('geo')">
              ${getSvgIcon('compass', 16)}
              <span data-i18n="tab_geo">Current Location</span>
            </button>
          </div>
          <div class="tab-indicator" id="tab-indicator" aria-hidden="true"></div>
        </div>

        <!-- Mode 1: Area Dropdowns (Indic-safe floating labels, single custom chevron) -->
        <div id="mode-dropdown" class="input-grid" role="tabpanel" aria-labelledby="tab-drop">
          <div class="field m3-field m3-field--select is-filled">
            <div class="m3-field-box">
              <select id="sel-district" class="m3-field-control" aria-label="District" onchange="onDistrictChange()">
                <option value="" data-i18n="opt_select_district">All Districts...</option>
              </select>
              <label for="sel-district" id="lbl-district" class="m3-field-label" data-i18n="label_district">District (34 Districts)</label>
              <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
            </div>
          </div>
          <div class="field m3-field m3-field--select is-filled">
            <div class="m3-field-box">
              <select id="sel-ac" class="m3-field-control" aria-label="Assembly Constituency" onchange="loadLadder()">
                <option value="" data-i18n="opt_select_ac">Select Constituency...</option>
              </select>
              <label for="sel-ac" id="lbl-ac" class="m3-field-label" data-i18n="label_ac">Assembly Constituency (182 Seats)</label>
              <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
            </div>
          </div>
          <div class="field m3-field m3-field--select is-filled">
            <div class="m3-field-box">
              <select id="sel-taluka" class="m3-field-control" aria-label="Taluka Panchayat" onchange="onTalukaOrGPChange()">
                <option value="" data-i18n="opt_select_taluka">Select Taluka (optional)...</option>
              </select>
              <label for="sel-taluka" id="lbl-taluka" class="m3-field-label" data-i18n="label_taluka">Taluka / Taluka Panchayat</label>
              <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
            </div>
          </div>
          <div class="field m3-field m3-field--select is-filled">
            <div class="m3-field-box">
              <select id="sel-gp" class="m3-field-control" aria-label="Gram Panchayat" onchange="onTalukaOrGPChange()">
                <option value="" data-i18n="opt_select_gp">Select Gram Panchayat (optional)...</option>
              </select>
              <label for="sel-gp" id="lbl-gp" class="m3-field-label" data-i18n="label_gp">Village / Gram Panchayat</label>
              <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
            </div>
          </div>
        </div>

        <!-- Mode 1b: Municipal Corporation & Ward (Tier 2) -->
        <div id="mode-mc" style="display:none;" class="input-grid" role="tabpanel" aria-labelledby="tab-mc">
          <div class="field m3-field m3-field--select is-filled">
            <div class="m3-field-box">
              <select id="sel-mc" class="m3-field-control" aria-label="Municipal Corporation" onchange="onMCChange()">
                <option value="" data-i18n="opt_select_mc">Select Municipal Corporation...</option>
              </select>
              <label for="sel-mc" id="lbl-mc" class="m3-field-label" data-i18n="label_mc">Municipal Corporation (17 Corps)</label>
              <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
            </div>
          </div>
          <div class="field m3-field m3-field--select is-filled">
            <div class="m3-field-box">
              <select id="sel-ward" class="m3-field-control" aria-label="Ward" onchange="loadLadderMC()">
                <option value="" data-i18n="opt_select_ward">Select Corporation first...</option>
              </select>
              <label for="sel-ward" id="lbl-ward" class="m3-field-label" data-i18n="label_ward">Ward</label>
              <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
            </div>
          </div>
        </div>

        <!-- Mode 2: PIN Code -->
        <div id="mode-pincode" style="display:none;" class="input-grid input-grid-pin" role="tabpanel" aria-labelledby="tab-pin">
          <div class="field m3-field field-search">
            <div class="m3-field-box">
              <input type="text" id="input-pin" class="m3-field-control" aria-label="6-digit PIN Code" inputmode="numeric" pattern="[0-9]{6}" placeholder=" " maxlength="6" onkeydown="if(event.key==='Enter')lookupPin()">
              <label for="input-pin" id="lbl-pincode" class="m3-field-label" data-i18n="label_pincode">6-digit PIN Code</label>
            </div>
            <span class="m3-field-hint">380061, 382010, 395003, 385535</span>
          </div>
          <div class="field field-filter">
            <button type="button" class="btn-locate" id="btn-pin" onclick="lookupPin()">
              ${getSvgIcon('search', 16)}
              <span data-i18n="btn_search_pin">Search PIN</span>
            </button>
          </div>
        </div>

        <!-- Mode 3: Geolocation -->
        <div id="mode-geo" style="display:none;" class="geo-panel" role="tabpanel" aria-labelledby="tab-geo">
          <div class="geo-privacy-note">
            ${getSvgIcon('lock', 18)}
            <p id="geo-note" data-i18n="geo_note"><strong>Privacy Protected (DPDP Act):</strong> Your location is never logged or stored on our servers. Boundaries are resolved statelessly in your browser.</p>
          </div>
          <button type="button" class="btn-locate btn-geo-action" id="btn-geo" onclick="locateByGPS()">
            ${getSvgIcon('compass', 16)}
            <span data-i18n="btn_locate_me">Use My Location</span>
          </button>
        </div>

        <!-- Sample Presets (inside Finder ONLY, never on Landing) -->
        <div class="quick-picks-bar" role="group" aria-label="Sample constituencies">
          <span class="quick-picks-label" data-i18n="quick_picks_label">Quick examples:</span>
          <button type="button" class="quick-pick-chip is-active" data-quick-pick="ac-41" onclick="applyLocateQuickPick('ac', 'ac-41', this)" data-i18n="qp_ghatlodia">Ghatlodia (AC-41)</button>
          <button type="button" class="quick-pick-chip" data-quick-pick="ac-7" onclick="applyLocateQuickPick('ac', 'ac-7', this)" data-i18n="qp_vav">Vav-Tharad (34th District)</button>
          <button type="button" class="quick-pick-chip" data-quick-pick="mc-amc" onclick="applyLocateQuickPick('mc', 'mc-amc', this)" data-i18n="qp_amc">Ahmedabad Municipal Corp</button>
          <button type="button" class="quick-pick-chip" data-quick-pick="gp-punsari" onclick="applyLocateQuickPick('gp', 'gp-punsari', this)" data-i18n="qp_punsari">Punsari Gram Panchayat</button>
        </div>

        <div id="locate-feedback" class="inline-alert" role="status" aria-live="polite" style="display:none;"></div>

        <!-- Disambiguation Box -->
        <div id="disambig-box" class="disambig-card" role="region" aria-labelledby="disambig-title" style="display:none;">
          <div class="disambig-head">
            ${getSvgIcon('mapPin', 18)}
            <h3 id="disambig-title">Constituency Disambiguation Required</h3>
          </div>
          <p id="disambig-prompt" class="disambig-prompt"></p>
          <div id="disambig-options" class="disambig-options"></div>
        </div>

        <!-- Compact Collapsible Delimitation Note (preserves #meta-box for i18n updates) -->
        <details class="m3-disclosure m3-meta-disclosure">
          <summary class="m3-disclosure-trigger">
            <span class="m3-disclosure-label">${getSvgIcon('info', 15)} <span>Boundary Data &amp; Delimitation</span></span>
            <span class="m3-disclosure-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 16)}</span>
          </summary>
          <div class="m3-disclosure-panel">
            <div class="meta-box" id="meta-box" data-i18n="meta_box">
              <strong>Boundary Data &amp; Delimitation:</strong> Delimitation Order 2008 and Revenue Gazette 2 Oct 2025 (Vav-Tharad 34th District included) — 34 Districts, 182 MLAs, 26 Lok Sabha MPs, 11 Rajya Sabha MPs.
            </div>
          </div>
        </details>
      </div>
    </section>`;
}
