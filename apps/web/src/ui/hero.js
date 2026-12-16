// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Hero & "Locate Your Sevak" Multi-Mode Input Flow (F1) with Quick-Pick Presets

import { GUJARAT_OUTLINE_SVG, getSvgIcon } from './icons.js';

export function renderHeroSection() {
  return `
    <section class="hero" aria-labelledby="hero-title">
      ${GUJARAT_OUTLINE_SVG}
      <div class="hero-content">
        <h2 id="hero-title" data-i18n="hero_title">Locate Your Sevak</h2>
        <p id="hero-desc" class="hero-desc" data-i18n="hero_desc">View elected representatives across every tier of government for your area, along with verified affidavits and election records.</p>

        <div class="quick-picks-bar" role="group" aria-label="Sample constituencies">
          <span class="quick-picks-label" data-i18n="quick_picks_label">Quick examples:</span>
          <button type="button" class="quick-pick-chip is-active" data-quick-pick="ac-41" onclick="applyLocateQuickPick('ac', 'ac-41', this)" data-i18n="qp_ghatlodia">Ghatlodia (AC-41)</button>
          <button type="button" class="quick-pick-chip" data-quick-pick="ac-7" onclick="applyLocateQuickPick('ac', 'ac-7', this)" data-i18n="qp_vav">Vav-Tharad (34th District)</button>
          <button type="button" class="quick-pick-chip" data-quick-pick="mc-amc" onclick="applyLocateQuickPick('mc', 'mc-amc', this)" data-i18n="qp_amc">Ahmedabad Municipal Corp</button>
          <button type="button" class="quick-pick-chip" data-quick-pick="gp-punsari" onclick="applyLocateQuickPick('gp', 'gp-punsari', this)" data-i18n="qp_punsari">Punsari Gram Panchayat</button>
        </div>

        <div class="tabs-shell">
          <div class="tabs" role="tablist" aria-label="Locate modes">
            <button type="button" class="tab-btn active" role="tab" aria-selected="true" id="tab-drop" onclick="switchMode('dropdown')">
              ${getSvgIcon('mapPin', 16)}
              <span data-i18n="tab_dropdown">Select Constituency</span>
            </button>
            <button type="button" class="tab-btn" role="tab" aria-selected="false" id="tab-mc" onclick="switchMode('mc')">
              ${getSvgIcon('building', 16)}
              <span data-i18n="tab_mc">Corporation &amp; Ward</span>
            </button>
            <button type="button" class="tab-btn" role="tab" aria-selected="false" id="tab-pin" onclick="switchMode('pincode')">
              ${getSvgIcon('mailbox', 16)}
              <span data-i18n="tab_pincode">PIN Code</span>
            </button>
            <button type="button" class="tab-btn" role="tab" aria-selected="false" id="tab-geo" onclick="switchMode('geo')">
              ${getSvgIcon('compass', 16)}
              <span data-i18n="tab_geo">Current Location</span>
            </button>
          </div>
          <div class="tab-indicator" id="tab-indicator" aria-hidden="true"></div>
        </div>

        <!-- Mode 1: Dropdown -->
        <div id="mode-dropdown" class="input-grid" role="tabpanel" aria-labelledby="tab-drop">
          <div class="field">
            <label for="sel-district" id="lbl-district" data-i18n="label_district">District (34 Districts)</label>
            <select id="sel-district" aria-label="District" onchange="onDistrictChange()">
              <option value="" data-i18n="opt_select_district">All Districts...</option>
            </select>
          </div>
          <div class="field">
            <label for="sel-ac" id="lbl-ac" data-i18n="label_ac">Assembly Constituency (182 Seats)</label>
            <select id="sel-ac" aria-label="Assembly Constituency" onchange="loadLadder()">
              <option value="" data-i18n="opt_select_ac">Select Constituency...</option>
            </select>
          </div>
          <div class="field">
            <label for="sel-taluka" id="lbl-taluka" data-i18n="label_taluka">Taluka / Taluka Panchayat</label>
            <select id="sel-taluka" aria-label="Taluka Panchayat" onchange="onTalukaOrGPChange()">
              <option value="" data-i18n="opt_select_taluka">Select Taluka (optional)...</option>
            </select>
          </div>
          <div class="field">
            <label for="sel-gp" id="lbl-gp" data-i18n="label_gp">Village / Gram Panchayat</label>
            <select id="sel-gp" aria-label="Gram Panchayat" onchange="onTalukaOrGPChange()">
              <option value="" data-i18n="opt_select_gp">Select Gram Panchayat (optional)...</option>
            </select>
          </div>
        </div>

        <!-- Mode 1b: Municipal Corporation & Ward (Tier 2) -->
        <div id="mode-mc" style="display:none;" class="input-grid" role="tabpanel" aria-labelledby="tab-mc">
          <div class="field">
            <label for="sel-mc" id="lbl-mc" data-i18n="label_mc">Municipal Corporation (17 Corps)</label>
            <select id="sel-mc" aria-label="Municipal Corporation" onchange="onMCChange()">
              <option value="" data-i18n="opt_select_mc">Select Municipal Corporation...</option>
            </select>
          </div>
          <div class="field">
            <label for="sel-ward" id="lbl-ward" data-i18n="label_ward">Ward</label>
            <select id="sel-ward" aria-label="Ward" onchange="loadLadderMC()">
              <option value="" data-i18n="opt_select_ward">Select Corporation first...</option>
            </select>
          </div>
        </div>

        <!-- Mode 2: PIN Code -->
        <div id="mode-pincode" style="display:none;" class="input-grid" role="tabpanel" aria-labelledby="tab-pin">
          <div class="field field-search">
            <label for="input-pin" id="lbl-pincode" data-i18n="label_pincode">6-digit PIN Code</label>
            <input type="text" id="input-pin" aria-label="6-digit PIN Code" inputmode="numeric" pattern="[0-9]{6}" placeholder="380061, 385535, 382010" maxlength="6" onkeydown="if(event.key==='Enter')lookupPin()">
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

        <div class="meta-box" id="meta-box" data-i18n="meta_box">
          <strong>Boundary Data &amp; Delimitation:</strong> Delimitation Order 2008 and Revenue Gazette 2 Oct 2025 (Vav-Tharad 34th District included) — 34 Districts, 182 MLAs, 26 Lok Sabha MPs, 11 Rajya Sabha MPs.
        </div>
      </div>
    </section>`;
}
