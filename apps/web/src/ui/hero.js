// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Hero & "Locate Your Sevak" Multi-Mode Input Flow (F1)

import { GUJARAT_OUTLINE_SVG, getSvgIcon } from './icons.js';

export function renderHeroSection() {
  return `
    <section class="hero" aria-labelledby="hero-title">
      ${GUJARAT_OUTLINE_SVG}
      <div class="hero-content">
        <h2 id="hero-title" data-i18n="hero_title">તમારા સેવકને શોધો (Locate Your Sevak)</h2>
        <p id="hero-desc" class="hero-desc" data-i18n="hero_desc">તમારા વિસ્તારના તમામ સ્તરના ચૂંટાયેલા પ્રતિનિધિઓ, તેમની કામગીરી, ચૂંટણી પરિણામો અને સત્તાવાર એફિડેવિટ જુઓ.</p>

        <div class="tabs-shell">
          <div class="tabs" role="tablist" aria-label="Locate modes">
            <button type="button" class="tab-btn active" role="tab" aria-selected="true" id="tab-drop" onclick="switchMode('dropdown')">
              ${getSvgIcon('mapPin', 16)}
              <span data-i18n="tab_dropdown">મતવિસ્તાર પસંદ કરો (Dropdown)</span>
            </button>
            <button type="button" class="tab-btn" role="tab" aria-selected="false" id="tab-mc" onclick="switchMode('mc')">
              ${getSvgIcon('building', 16)}
              <span data-i18n="tab_mc">મહાનગરપાલિકા અને વોર્ડ (Corporation & Ward)</span>
            </button>
            <button type="button" class="tab-btn" role="tab" aria-selected="false" id="tab-pin" onclick="switchMode('pincode')">
              ${getSvgIcon('mailbox', 16)}
              <span data-i18n="tab_pincode">પિન કોડ (PIN Code)</span>
            </button>
            <button type="button" class="tab-btn" role="tab" aria-selected="false" id="tab-geo" onclick="switchMode('geo')">
              ${getSvgIcon('compass', 16)}
              <span data-i18n="tab_geo">સ્થાન આધારે (Geolocation)</span>
            </button>
          </div>
          <div class="tab-indicator" id="tab-indicator" aria-hidden="true"></div>
        </div>

        <!-- Mode 1: Dropdown -->
        <div id="mode-dropdown" class="input-grid" role="tabpanel" aria-labelledby="tab-drop">
          <div class="field">
            <label for="sel-district" id="lbl-district" data-i18n="label_district">જિલ્લો (District - 34 Districts)</label>
            <select id="sel-district" onchange="onDistrictChange()">
              <option value="" data-i18n="opt_select_district">બધા જિલ્લાઓ...</option>
            </select>
          </div>
          <div class="field">
            <label for="sel-ac" id="lbl-ac" data-i18n="label_ac">વિધાનસભા બેઠક (Assembly Constituency - 182 Seats)</label>
            <select id="sel-ac" onchange="loadLadder()">
              <option value="" data-i18n="opt_select_ac">બેઠક પસંદ કરો...</option>
            </select>
          </div>
          <div class="field field-action">
            <button type="button" class="btn-locate" id="btn-locate-ac" onclick="onLocateClick()">
              ${getSvgIcon('search', 16)}
              <span data-i18n="btn_locate">શોધો (Locate)</span>
            </button>
          </div>
        </div>

        <!-- Mode 1b: Municipal Corporation & Ward (Tier 2) -->
        <div id="mode-mc" style="display:none;" class="input-grid" role="tabpanel" aria-labelledby="tab-mc">
          <div class="field">
            <label for="sel-mc" id="lbl-mc" data-i18n="label_mc">મહાનગરપાલિકા (Municipal Corporation - 17 Corps)</label>
            <select id="sel-mc" onchange="onMCChange()">
              <option value="" data-i18n="opt_select_mc">મહાનગરપાલિકા પસંદ કરો...</option>
            </select>
          </div>
          <div class="field">
            <label for="sel-ward" id="lbl-ward" data-i18n="label_ward">વોર્ડ (Ward)</label>
            <select id="sel-ward" onchange="loadLadderMC()">
              <option value="" data-i18n="opt_select_ward">પહેલા મહાનગરપાલિકા પસંદ કરો...</option>
            </select>
          </div>
          <div class="field field-action">
            <button type="button" class="btn-locate" id="btn-locate-mc" onclick="onLocateMCClick()">
              ${getSvgIcon('search', 16)}
              <span data-i18n="btn_locate">શોધો (Locate)</span>
            </button>
          </div>
        </div>

        <!-- Mode 2: PIN Code -->
        <div id="mode-pincode" style="display:none;" class="input-grid" role="tabpanel" aria-labelledby="tab-pin">
          <div class="field field-search">
            <label for="input-pin" id="lbl-pincode" data-i18n="label_pincode">૬-અંકનો પિન કોડ (PIN Code)</label>
            <input type="text" id="input-pin" inputmode="numeric" pattern="[0-9]{6}" placeholder="e.g. 380061, 385535, 382010" maxlength="6" onkeydown="if(event.key==='Enter')lookupPin()">
          </div>
          <div class="field field-filter">
            <button type="button" class="btn-locate" id="btn-pin" onclick="lookupPin()">
              ${getSvgIcon('search', 16)}
              <span data-i18n="btn_search_pin">શોધો (Search PIN)</span>
            </button>
          </div>
        </div>

        <!-- Mode 3: Geolocation -->
        <div id="mode-geo" style="display:none;" class="geo-panel" role="tabpanel" aria-labelledby="tab-geo">
          <div class="geo-privacy-note">
            ${getSvgIcon('lock', 18)}
            <p id="geo-note" data-i18n="geo_note"><strong>ગોપનીયતા સુરક્ષા (DPDP Act):</strong> તમારું સ્થાન સર્વર પર સંગ્રહિત થતું નથી. બ્રાઉઝરમાં જ સીમાચિહ્નો સાથે મેળવીને તમારો મતવિસ્તાર નક્કી થાય છે.</p>
          </div>
          <button type="button" class="btn-locate btn-geo-action" id="btn-geo" onclick="locateByGPS()">
            ${getSvgIcon('compass', 16)}
            <span data-i18n="btn_locate_me">મારા સ્થાન આધારે શોધો (Locate Me)</span>
          </button>
        </div>

        <div id="locate-feedback" class="inline-alert" role="status" aria-live="polite" style="display:none;"></div>

        <div class="meta-box" id="meta-box" data-i18n="meta_box">
          <strong>સીમા આંકડા અને વર્ઝન:</strong> ડિલિમિટેશન ઓર્ડર ૨૦૦૮ (વિધાનસભા/લોકસભા) · મહેસૂલ ગેઝેટ ૨ ઓક્ટોબર ૨૦૨૫ (વાવ-થરાદ ૩૪મો જિલ્લો સામેલ) · ૩૪ જિલ્લાઓ · ૧૮૨ ધારાસભ્યો · ૨૬ લોકસભા સાંસદો · ૧૧ રાજ્યસભા સાંસદો.
        </div>
      </div>
    </section>

    <!-- Disambiguation Box -->
    <div id="disambig-box" class="disambig-card" role="region" aria-labelledby="disambig-title" style="display:none;">
      <div class="disambig-head">
        ${getSvgIcon('mapPin', 18)}
        <h3 id="disambig-title">મતવિસ્તાર સ્પષ્ટતા જરૂરી છે (Disambiguation)</h3>
      </div>
      <p id="disambig-prompt" class="disambig-prompt"></p>
      <div id="disambig-options" class="disambig-options"></div>
    </div>`;
}
