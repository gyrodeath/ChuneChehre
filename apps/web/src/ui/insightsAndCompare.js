// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Feature Modules:
// 1. Interactive Gujarat 34-District & 182-Constituency Insights Explorer
// 2. Side-by-Side Equal-Treatment Representative Comparison + Neutral Quick Presets + Compare Dock

import { getSvgIcon } from './icons.js';

export function renderInsightsSection() {
  return `
    <!-- Gujarat District & Constituency Insights Explorer -->
    <section id="section-insights" class="section-block" aria-labelledby="insights-title">
      <div class="section-head-inline">
        <div>
          <h2 class="section-heading" id="insights-title" data-i18n="insights_title">Gujarat District &amp; Constituency Insights</h2>
          <p class="rep-meta" data-i18n="insights_subtitle">Factual, non-partisan breakdown across all 34 Gujarat districts and 182 Assembly seats — party split, reservations, and Form 26 disclosures.</p>
        </div>
        <span class="tier-badge badge-verified">
          ${getSvgIcon('barChart', 14)}
          <span data-i18n="insights_badge">ECI + Form 26 Verified</span>
        </span>
      </div>

      <div id="insights-kpi-strip" class="insights-kpi-grid" aria-live="polite">
        <div class="skeleton skeleton-card"></div>
        <div class="skeleton skeleton-card"></div>
        <div class="skeleton skeleton-card"></div>
        <div class="skeleton skeleton-card"></div>
      </div>

      <div class="insights-charts-row" id="insights-bars-row"></div>

      <div class="insights-explorer-grid">
        <div class="insights-map-card">
          <div class="insights-card-head">
            <h3 data-i18n="insights_map_heading">Interactive 34-District Gujarat Grid</h3>
            <div class="region-filter-bar" role="group" aria-label="Filter districts by region">
              <button type="button" class="cases-filter-chip region-filter-chip active" data-region="all" onclick="setInsightsRegion('all')" data-i18n="reg_all">All (34)</button>
              <button type="button" class="cases-filter-chip region-filter-chip" data-region="kachchh" onclick="setInsightsRegion('kachchh')" data-i18n="reg_kachchh">Kachchh</button>
              <button type="button" class="cases-filter-chip region-filter-chip" data-region="north" onclick="setInsightsRegion('north')" data-i18n="reg_north">North Gujarat</button>
              <button type="button" class="cases-filter-chip region-filter-chip" data-region="saurashtra" onclick="setInsightsRegion('saurashtra')" data-i18n="reg_saurashtra">Saurashtra</button>
              <button type="button" class="cases-filter-chip region-filter-chip" data-region="central" onclick="setInsightsRegion('central')" data-i18n="reg_central">Central Gujarat</button>
              <button type="button" class="cases-filter-chip region-filter-chip" data-region="south" onclick="setInsightsRegion('south')" data-i18n="reg_south">South Gujarat</button>
            </div>
          </div>
          <div id="gujarat-district-cartogram" class="district-cartogram-grid" role="region" aria-label="Interactive Gujarat 34 Districts Selector"></div>
        </div>

        <div class="insights-detail-card" id="insights-district-detail" aria-live="polite">
          <div class="skeleton skeleton-card"></div>
        </div>
      </div>
    </section>`;
}

export function renderCompareSection() {
  return `
    <!-- Side-by-Side Representative Comparison -->
    <section id="section-compare" class="section-block" aria-labelledby="compare-title">
      <div class="section-head-inline">
        <div>
          <h2 class="section-heading" id="compare-title" data-i18n="compare_title">Compare Two Representatives</h2>
          <p class="rep-meta" data-i18n="compare_subtitle">Neutral side-by-side comparison using identical official fields — assets, education, Form 26 cases, and election outcomes.</p>
        </div>
        <span class="tier-badge badge-verified">
          ${getSvgIcon('compare', 14)}
          <span data-i18n="compare_equal_badge">Equal Treatment Schema</span>
        </span>
      </div>

      <div class="compare-picker-card">
        <div class="compare-selects-row">
          <div class="field">
            <label for="compare-select-a" data-i18n="compare_label_a">Representative A</label>
            <select id="compare-select-a" aria-label="Select Representative A for comparison" onchange="onCompareSelectChange()"></select>
          </div>
          <div class="compare-swap-col">
            <button type="button" class="btn-secondary compare-swap-btn" id="btn-swap-compare" onclick="swapCompareSelections()" aria-label="Swap Representative A and B" title="Swap A and B">
              ${getSvgIcon('compare', 16)}
              <span data-i18n="compare_swap_btn">Swap</span>
            </button>
          </div>
          <div class="field">
            <label for="compare-select-b" data-i18n="compare_label_b">Representative B</label>
            <select id="compare-select-b" aria-label="Select Representative B for comparison" onchange="onCompareSelectChange()"></select>
          </div>
        </div>
        <div class="compare-actions-row">
          <button type="button" class="btn-primary" id="btn-run-compare" onclick="runComparison()">
            ${getSvgIcon('scales', 15)}
            <span data-i18n="compare_run_btn">Compare</span>
          </button>
          <button type="button" class="btn-secondary" id="btn-clear-compare" onclick="clearComparison()" data-i18n="compare_clear_btn">Reset</button>
        </div>
        <div class="compare-presets-bar" role="group" aria-label="Quick comparison presets">
          <span class="quick-picks-label" data-i18n="compare_presets_label">Neutral examples:</span>
          <button type="button" class="quick-pick-chip" onclick="applyComparePreset('p-bhupendra-patel', 'p-amit-chavda')" data-i18n="cmp_preset_1">Chief Minister &amp; Opposition Leader</button>
          <button type="button" class="quick-pick-chip" onclick="applyComparePreset('p-harsh-sanghavi', 'p-chaitar-vasava')" data-i18n="cmp_preset_2">Cabinet Minister &amp; Opposition MLA</button>
          <button type="button" class="quick-pick-chip" onclick="applyComparePreset('p-amit-shah', 'p-geniben-thakor')" data-i18n="cmp_preset_3">Gandhinagar &amp; Banaskantha MPs</button>
        </div>
      </div>

      <div id="compare-results-container" class="compare-results-wrap" aria-live="polite"></div>
    </section>`;
}

export function renderCompareDock() {
  return `
    <aside id="compare-dock" class="compare-dock" role="region" aria-label="Representative comparison tray" hidden>
      <div class="compare-dock-inner">
        <div class="compare-dock-slots" id="compare-dock-slots"></div>
        <div class="compare-dock-actions">
          <button type="button" class="btn-primary btn-sm" id="btn-dock-compare" onclick="openCompareSection()">
            ${getSvgIcon('compare', 14)}
            <span data-i18n="compare_dock_go">Compare Now</span>
          </button>
          <button type="button" class="icon-close-btn" style="min-width:36px;min-height:36px;" onclick="clearCompareQueue()" aria-label="Clear compare tray">
            ${getSvgIcon('xMark', 15)}
          </button>
        </div>
      </div>
    </aside>`;
}

export function getInsightsAndCompareClientScript() {
  return `
    let insightsData = null;
    let activeInsightsRegion = 'all';
    let selectedInsightsDistrictId = 'dist-ahmedabad';
    let allCompareCandidates = [];
    let compareQueue = [];
    let lastComparePayload = null;

    // Geographic grid coordinates (col 1..6, row 1..7) for 34-district Gujarat Cartogram
    const GUJARAT_TILE_COORDS = {
      'dist-kutch': { col: 1, row: 1, colSpan: 2, rowSpan: 2 },
      'dist-vav-tharad': { col: 3, row: 1 },
      'dist-banaskantha': { col: 4, row: 1 },
      'dist-sabarkantha': { col: 5, row: 1 },
      'dist-aravalli': { col: 6, row: 1 },
      'dist-patan': { col: 3, row: 2 },
      'dist-mehsana': { col: 4, row: 2 },
      'dist-gandhinagar': { col: 5, row: 2 },
      'dist-mahisagar': { col: 6, row: 2 },
      'dist-devbhumi-dwarka': { col: 1, row: 3 },
      'dist-jamnagar': { col: 2, row: 3 },
      'dist-morbi': { col: 3, row: 3 },
      'dist-surendranagar': { col: 4, row: 3 },
      'dist-ahmedabad': { col: 5, row: 3 },
      'dist-kheda': { col: 6, row: 3 },
      'dist-porbandar': { col: 1, row: 4 },
      'dist-rajkot': { col: 2, row: 4 },
      'dist-botad': { col: 3, row: 4 },
      'dist-anand': { col: 4, row: 4 },
      'dist-panchmahal': { col: 5, row: 4 },
      'dist-dahod': { col: 6, row: 4 },
      'dist-junagadh': { col: 1, row: 5 },
      'dist-gir-somnath': { col: 2, row: 5 },
      'dist-amreli': { col: 3, row: 5 },
      'dist-bhavnagar': { col: 4, row: 5 },
      'dist-vadodara': { col: 5, row: 5 },
      'dist-chhota-udepur': { col: 6, row: 5 },
      'dist-bharuch': { col: 3, row: 6 },
      'dist-narmada': { col: 4, row: 6 },
      'dist-surat': { col: 5, row: 6 },
      'dist-tapi': { col: 6, row: 6 },
      'dist-navsari': { col: 4, row: 7 },
      'dist-dang': { col: 5, row: 7 },
      'dist-valsad': { col: 6, row: 7 }
    };

    async function loadInsightsData() {
      try {
        const res = await fetch('/api/v1/insights');
        if (!res.ok) return;
        insightsData = await res.json();
        renderInsightsUI();
      } catch (err) {
        console.error('Failed to load insights:', err);
      }
    }

    function setInsightsRegion(region) {
      activeInsightsRegion = region || 'all';
      document.querySelectorAll('#section-insights .region-filter-chip').forEach(btn => {
        const isAct = btn.getAttribute('data-region') === activeInsightsRegion;
        btn.classList.toggle('active', isAct);
        btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
      });
      if (insightsData && insightsData.districts) {
        const matching = activeInsightsRegion === 'all'
          ? insightsData.districts
          : insightsData.districts.filter(d => d.region === activeInsightsRegion);
        if (matching.length && !matching.some(d => d.unit_id === selectedInsightsDistrictId)) {
          selectedInsightsDistrictId = matching[0].unit_id;
        }
      }
      renderInsightsCartogramAndDetail();
    }

    function selectInsightsDistrict(distId) {
      selectedInsightsDistrictId = distId;
      renderInsightsCartogramAndDetail();
    }

    function selectDistrictAndAcFromInsights(distId, acId) {
      if (typeof switchWorkspaceView === 'function') {
        switchWorkspaceView('locate');
      }
      if (typeof clearQuickPickSelection === 'function') clearQuickPickSelection();
      const distSel = document.getElementById('sel-district');
      const acSel = document.getElementById('sel-ac');
      if (typeof switchMode === 'function') switchMode('dropdown');
      if (distSel) distSel.value = distId;
      const filtered = allConstituencies.filter(c => c.admin_unit_id === distId);
      if (typeof populateACDropdown === 'function') populateACDropdown(filtered);
      if (acSel) acSel.value = acId;
      if (typeof loadLadder === 'function') loadLadder(acId);
    }

    function renderInsightsUI() {
      if (!insightsData || !insightsData.statewide_summary) return;
      const s = insightsData.statewide_summary;
      const dict = I18N[currentLang];

      const kpiEl = document.getElementById('insights-kpi-strip');
      if (kpiEl) {
        kpiEl.innerHTML =
          '<div class="insight-kpi-card">' +
            '<span class="insight-kpi-label">' + escapeHtml(dict.kpi_districts || 'Gujarat Districts') + '</span>' +
            '<div class="insight-kpi-val">' + s.total_districts + '</div>' +
            '<span class="rep-meta">' + escapeHtml(dict.kpi_vav_note || 'Includes Vav-Tharad (Oct 2025)') + '</span>' +
          '</div>' +
          '<div class="insight-kpi-card">' +
            '<span class="insight-kpi-label">' + escapeHtml(dict.kpi_vs_seats || 'Vidhan Sabha Seats') + '</span>' +
            '<div class="insight-kpi-val">' + s.total_vidhan_sabha_seats + '</div>' +
            '<span class="rep-meta">' + escapeHtml(dict.res_gen_short || 'GEN') + ' ' + s.reservation_split.GEN + ', ' + escapeHtml(dict.res_sc_short || 'SC') + ' ' + s.reservation_split.SC + ', ' + escapeHtml(dict.res_st_short || 'ST') + ' ' + s.reservation_split.ST + '</span>' +
          '</div>' +
          '<div class="insight-kpi-card">' +
            '<span class="insight-kpi-label">' + escapeHtml(dict.kpi_parliament || 'Parliament MPs') + '</span>' +
            '<div class="insight-kpi-val">' + (s.total_lok_sabha_seats + s.total_rajya_sabha_seats) + '</div>' +
            '<span class="rep-meta">' + escapeHtml(dict.ls_label || 'Lok Sabha') + ' ' + s.total_lok_sabha_seats + ', ' + escapeHtml(dict.rs_label || 'Rajya Sabha') + ' ' + s.total_rajya_sabha_seats + '</span>' +
          '</div>' +
          '<div class="insight-kpi-card">' +
            '<span class="insight-kpi-label">' + escapeHtml(dict.kpi_form26 || 'Form 26 Case Disclosures') + '</span>' +
            '<div class="insight-kpi-val">' + s.mlas_with_declared_cases + ' / ' + s.total_vidhan_sabha_seats + '</div>' +
            '<span class="rep-meta">' + s.total_legal_cases_tracked + ' ' + escapeHtml(dict.kpi_cases_tracked || 'cases tracked, ') + s.women_mlas_count + ' ' + escapeHtml(dict.kpi_women_mlas || 'women MLAs') + '</span>' +
          '</div>';
      }

      const barsEl = document.getElementById('insights-bars-row');
      if (barsEl) {
        let partyRows = '';
        (s.party_breakdown_mlas || []).forEach(pb => {
          const pct = ((pb.count / s.total_vidhan_sabha_seats) * 100).toFixed(1);
          const pName = currentLang === 'en' ? pb.name_en : (currentLang === 'hi' ? (pb.name_hi || pb.name_en) : (pb.name_gu || pb.name_en));
          partyRows += '<div class="bar-row">' +
            '<div class="bar-meta"><span>' + escapeHtml(pName) + ' (' + escapeHtml(pb.abbreviation) + ')</span><strong>' + pb.count + ' (' + pct + '%)</strong></div>' +
            '<div class="bar-track" role="img" aria-label="' + escapeHtml(pName) + ': ' + pb.count + ' seats (' + pct + '%)"><div class="bar-fill" style="width:' + Math.max(2, parseFloat(pct)) + '%"></div></div>' +
          '</div>';
        });

        const resTotal = s.total_vidhan_sabha_seats || 182;
        const genPct = ((s.reservation_split.GEN / resTotal) * 100).toFixed(1);
        const stPct = ((s.reservation_split.ST / resTotal) * 100).toFixed(1);
        const scPct = ((s.reservation_split.SC / resTotal) * 100).toFixed(1);
        const casePct = ((s.mlas_with_declared_cases / resTotal) * 100).toFixed(1);
        const cleanPct = ((s.mlas_zero_cases / resTotal) * 100).toFixed(1);

        barsEl.innerHTML =
          '<div class="chart-card" style="margin-bottom:0;">' +
            '<div class="chart-title">' + svgIcon('barChart', 16) + ' <span>' + escapeHtml(dict.insights_party_chart || '15th Gujarat Assembly — Party Seat Split (182 Seats)') + '</span></div>' +
            partyRows +
          '</div>' +
          '<div class="chart-card" style="margin-bottom:0;">' +
            '<div class="chart-title">' + svgIcon('scales', 16) + ' <span>' + escapeHtml(dict.insights_res_chart || 'Reservation & Form 26 Transparency Overview') + '</span></div>' +
            '<div class="bar-row"><div class="bar-meta"><span>' + escapeHtml(dict.res_gen_lbl || 'General (GEN)') + '</span><strong>' + s.reservation_split.GEN + ' (' + genPct + '%)</strong></div><div class="bar-track" role="img" aria-label="General seats: ' + s.reservation_split.GEN + ' (' + genPct + '%)"><div class="bar-fill" style="width:' + genPct + '%"></div></div></div>' +
            '<div class="bar-row"><div class="bar-meta"><span>' + escapeHtml(dict.res_st_lbl || 'Scheduled Tribe (ST)') + '</span><strong>' + s.reservation_split.ST + ' (' + stPct + '%)</strong></div><div class="bar-track" role="img" aria-label="Scheduled Tribe seats: ' + s.reservation_split.ST + ' (' + stPct + '%)"><div class="bar-fill" style="width:' + stPct + '%"></div></div></div>' +
            '<div class="bar-row"><div class="bar-meta"><span>' + escapeHtml(dict.res_sc_lbl || 'Scheduled Caste (SC)') + '</span><strong>' + s.reservation_split.SC + ' (' + scPct + '%)</strong></div><div class="bar-track" role="img" aria-label="Scheduled Caste seats: ' + s.reservation_split.SC + ' (' + scPct + '%)"><div class="bar-fill" style="width:' + scPct + '%"></div></div></div>' +
            '<div class="bar-row"><div class="bar-meta"><span>' + escapeHtml(dict.kpi_zero_cases || 'MLAs Declaring 0 Cases (Form 26)') + '</span><strong>' + s.mlas_zero_cases + ' (' + cleanPct + '%)</strong></div><div class="bar-track" role="img" aria-label="Zero declared cases: ' + s.mlas_zero_cases + ' (' + cleanPct + '%)"><div class="bar-fill" style="width:' + cleanPct + '%"></div></div></div>' +
            '<div class="bar-row"><div class="bar-meta"><span>' + escapeHtml(dict.kpi_with_cases || 'MLAs Declaring >=1 Case (Form 26)') + '</span><strong>' + s.mlas_with_declared_cases + ' (' + casePct + '%)</strong></div><div class="bar-track" role="img" aria-label="Declared cases >= 1: ' + s.mlas_with_declared_cases + ' (' + casePct + '%)"><div class="bar-fill" style="width:' + casePct + '%"></div></div></div>' +
          '</div>';
      }

      renderInsightsCartogramAndDetail();
    }

    function renderInsightsCartogramAndDetail() {
      if (!insightsData || !insightsData.districts) return;
      const dict = I18N[currentLang];
      const cartEl = document.getElementById('gujarat-district-cartogram');
      const detEl = document.getElementById('insights-district-detail');
      if (!cartEl || !detEl) return;

      const isAll = activeInsightsRegion === 'all';
      cartEl.classList.toggle('is-geo-grid', isAll);
      const visibleDists = isAll
        ? insightsData.districts
        : insightsData.districts.filter(d => d.region === activeInsightsRegion);

      let tilesHtml = '';
      visibleDists.forEach(d => {
        const dName = currentLang === 'en' ? d.name_en : (currentLang === 'hi' ? (d.name_hi || d.name_en) : (d.name_gu || d.name_en));
        const active = d.unit_id === selectedInsightsDistrictId;
        const pos = isAll ? GUJARAT_TILE_COORDS[d.unit_id] : null;
        let styleAttr = '';
        if (pos) {
          styleAttr = ' style="--g-col:' + pos.col + ';--g-row:' + pos.row + ';--g-cspan:' + (pos.colSpan || 1) + ';--g-rspan:' + (pos.rowSpan || 1) + ';"';
        }
        const seatLabel = d.ac_count === 1 ? (dict.seat_singular || 'Seat') : (dict.seats_short || 'Seats');
        tilesHtml += '<button type="button" class="district-tile' + (active ? ' is-selected' : '') + (d.is_new_2025 ? ' is-new' : '') + '"' +
          styleAttr +
          ' onclick="selectInsightsDistrict(\\'' + escapeHtml(d.unit_id) + '\\')" aria-pressed="' + (active ? 'true' : 'false') + '">' +
          '<span class="dtile-name">' + escapeHtml(dName) + '</span>' +
          '<span class="dtile-meta">' + d.ac_count + ' ' + escapeHtml(seatLabel) + (d.is_new_2025 ? ' (2025)' : '') + '</span>' +
        '</button>';
      });
      cartEl.innerHTML = tilesHtml;

      const dist = insightsData.districts.find(d => d.unit_id === selectedInsightsDistrictId) || visibleDists[0];
      if (!dist) {
        detEl.innerHTML = '<div class="empty-state">' + escapeHtml(dict.no_results_found) + '</div>';
        return;
      }

      const dTitle = currentLang === 'en' ? dist.name_en : (currentLang === 'hi' ? (dist.name_hi || dist.name_en) : (dist.name_gu || dist.name_en));

      const partyBadges = Object.entries(dist.party_counts || {})
        .sort((a, b) => b[1] - a[1])
        .map(([abbr, cnt]) => '<span class="case-stat-pill">' + escapeHtml(abbr) + ': <strong>' + cnt + '</strong></span>')
        .join('');

      let acListHtml = '';
      (dist.constituencies || []).forEach(ac => {
        const acName = currentLang === 'en' ? ac.name_en : (currentLang === 'hi' ? (ac.name_hi || ac.name_en) : (ac.name_gu || ac.name_en));
        const mla = ac.mla;
        const mlaName = mla
          ? (currentLang === 'en' ? mla.canonical_name_en : (currentLang === 'hi' ? (mla.canonical_name_hi || mla.canonical_name_en) : (mla.canonical_name_gu || mla.canonical_name_en)))
          : dict.badge_pending;
        const inCompare = mla && compareQueue.includes(mla.person_id);
        const caseLbl = (mla && mla.cases_count === 1) ? (dict.case_singular || 'Case') : (dict.cases_word || 'Cases');
        acListHtml += '<div class="insight-ac-row">' +
          '<div class="insight-ac-main">' +
            '<div class="insight-ac-head">' +
              '<strong>' + ac.number + '. ' + escapeHtml(acName) + '</strong>' +
              '<span class="corp-seat-tag">' + escapeHtml(ac.reservation_type) + '</span>' +
              (mla ? '<span class="case-stat-pill">' + escapeHtml(mla.party_abbr) + '</span>' : '') +
              (mla && mla.cases_count > 0 ? '<span class="case-stat-pill is-pending">' + mla.cases_count + ' ' + escapeHtml(caseLbl) + '</span>' : '') +
            '</div>' +
            '<div class="rep-meta">' + escapeHtml(mlaName) + (mla && mla.formatted_assets ? ' — ' + escapeHtml(mla.formatted_assets) : '') + '</div>' +
          '</div>' +
          '<div class="insight-ac-actions">' +
            '<button type="button" class="btn-secondary btn-xs" onclick="selectDistrictAndAcFromInsights(\\'' + escapeHtml(dist.unit_id) + '\\', \\'' + escapeHtml(ac.constituency_id) + '\\')">' + escapeHtml(dict.btn_ladder_jump || 'Ladder') + '</button>' +
            (mla ? '<button type="button" class="btn-secondary btn-xs" onclick="viewProfile(\\'' + escapeHtml(mla.person_id) + '\\')">' + escapeHtml(dict.details || 'Profile') + '</button>' : '') +
            (mla ? '<button type="button" class="btn-compare-toggle' + (inCompare ? ' is-added' : '') + '" onclick="toggleCompareCandidate(\\'' + escapeHtml(mla.person_id) + '\\')">' + (inCompare ? ('✓ ' + escapeHtml(dict.compared_added || 'Added')) : ('+ ' + escapeHtml(dict.compare_short || 'Compare'))) + '</button>' : '') +
          '</div>' +
        '</div>';
      });

      detEl.innerHTML =
        '<div class="insights-detail-head">' +
          '<div>' +
            '<h3 style="margin:0;">' + escapeHtml(dTitle) + '</h3>' +
            '<div class="rep-meta" style="margin-top:4px;">' +
              dist.ac_count + ' ' + escapeHtml(dict.kpi_vs_seats || 'Vidhan Sabha Seats') +
              ' (GEN ' + dist.reservation_counts.GEN + ', SC ' + dist.reservation_counts.SC + ', ST ' + dist.reservation_counts.ST + ')' +
              (dist.local_bodies_count ? ' — ' + dist.local_bodies_count + ' ' + escapeHtml(dict.local_bodies_lbl || 'Local Bodies') : '') +
            '</div>' +
          '</div>' +
          (dist.is_new_2025 ? '<span class="tier-badge badge-verified">Oct 2025 Gazette</span>' : '') +
        '</div>' +
        '<div class="cases-summary-bar" style="margin:10px 0;">' + partyBadges + '</div>' +
        '<div class="insights-ac-scroll">' + acListHtml + '</div>';
    }

    // -----------------------------------------------------------------------
    // Side-by-Side Representative Comparison (Neutral Clean Default + Presets)
    // -----------------------------------------------------------------------
    async function loadCompareCandidatesPool() {
      try {
        const res = await fetch('/api/v1/politicians?limit=500&fields=summary');
        if (!res.ok) return;
        const data = await res.json();
        allCompareCandidates = data.items || [];
        populateCompareDropdowns();
        renderCompareDockUI();
        runComparison();
      } catch (err) {
        console.error('Failed to load compare candidates:', err);
      }
    }

    function populateCompareDropdowns() {
      const selA = document.getElementById('compare-select-a');
      const selB = document.getElementById('compare-select-b');
      if (!selA || !selB || !allCompareCandidates.length) return;
      const dict = I18N[currentLang];
      const prevA = compareQueue[0] || selA.value || '';
      const prevB = compareQueue[1] || selB.value || '';

      const buildOptions = (sel, selectedId) => {
        sel.innerHTML = '<option value="">' + escapeHtml(dict.compare_pick_prompt || 'Select representative...') + '</option>';
        allCompareCandidates.forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.person_id;
          const pName = formatPersonName(p);
          const seat = p.constituency ? (p.constituency['name_' + currentLang] || p.constituency.name_en) : (p.localBody ? (p.localBody['name_' + currentLang] || p.localBody.name_en) : dict.statewide);
          const abbr = p.party?.abbreviation || 'IND';
          opt.textContent = pName + ' (' + abbr + ', ' + seat + ')';
          sel.appendChild(opt);
        });
        sel.value = selectedId;
      };
      buildOptions(selA, prevA);
      buildOptions(selB, prevB);
    }

    function applyComparePreset(idA, idB) {
      compareQueue = [idA, idB];
      const selA = document.getElementById('compare-select-a');
      const selB = document.getElementById('compare-select-b');
      if (selA) selA.value = idA;
      if (selB) selB.value = idB;
      renderCompareDockUI();
      if (typeof renderInsightsCartogramAndDetail === 'function') renderInsightsCartogramAndDetail();
      if (typeof refreshDirectoryCompareButtons === 'function') refreshDirectoryCompareButtons();
      runComparison();
    }

    function onCompareSelectChange() {
      const a = document.getElementById('compare-select-a')?.value || '';
      const b = document.getElementById('compare-select-b')?.value || '';
      compareQueue = [a, b].filter(Boolean);
      renderCompareDockUI();
      if (a && b && a !== b) {
        runComparison();
      } else if (a && b && a === b) {
        const cont = document.getElementById('compare-results-container');
        if (cont) cont.innerHTML = '<div class="empty-state">' + escapeHtml(I18N[currentLang].compare_same_err || 'Please select two different representatives to compare.') + '</div>';
      } else {
        const cont = document.getElementById('compare-results-container');
        if (cont) cont.innerHTML = '<div class="empty-state">' + escapeHtml(I18N[currentLang].compare_empty_hint || 'Select any two representatives above (or click + Compare on any card) for a factual side-by-side comparison.') + '</div>';
      }
    }

    function swapCompareSelections() {
      const selA = document.getElementById('compare-select-a');
      const selB = document.getElementById('compare-select-b');
      if (!selA || !selB) return;
      const tmp = selA.value;
      selA.value = selB.value;
      selB.value = tmp;
      onCompareSelectChange();
    }

    function toggleCompareCandidate(personId) {
      if (!personId) return;
      const idx = compareQueue.indexOf(personId);
      if (idx !== -1) {
        compareQueue.splice(idx, 1);
      } else {
        if (compareQueue.length >= 2) compareQueue.shift();
        compareQueue.push(personId);
      }
      const selA = document.getElementById('compare-select-a');
      const selB = document.getElementById('compare-select-b');
      if (selA) selA.value = compareQueue[0] || '';
      if (selB) selB.value = compareQueue[1] || '';
      renderCompareDockUI();
      if (typeof renderInsightsCartogramAndDetail === 'function') renderInsightsCartogramAndDetail();
      if (typeof refreshDirectoryCompareButtons === 'function') refreshDirectoryCompareButtons();
      if (compareQueue.length === 2) runComparison();
    }

    function clearCompareQueue() {
      compareQueue = [];
      clearComparison();
    }

    function clearComparison() {
      const selA = document.getElementById('compare-select-a');
      const selB = document.getElementById('compare-select-b');
      if (selA) selA.value = '';
      if (selB) selB.value = '';
      compareQueue = [];
      lastComparePayload = null;
      const cont = document.getElementById('compare-results-container');
      if (cont) cont.innerHTML = '<div class="empty-state">' + escapeHtml(I18N[currentLang].compare_empty_hint || 'Select any two representatives above (or click + Compare on any card) for a factual side-by-side comparison.') + '</div>';
      renderCompareDockUI();
      if (typeof renderInsightsCartogramAndDetail === 'function') renderInsightsCartogramAndDetail();
      if (typeof refreshDirectoryCompareButtons === 'function') refreshDirectoryCompareButtons();
    }

    function openCompareSection() {
      if (typeof switchWorkspaceView === 'function') {
        switchWorkspaceView('compare');
      }
      runComparison();
    }

    function renderCompareDockUI() {
      const dock = document.getElementById('compare-dock');
      const slots = document.getElementById('compare-dock-slots');
      const goBtn = document.getElementById('btn-dock-compare');
      if (!dock || !slots) return;
      const isOnCompareView = typeof activeWorkspaceView !== 'undefined' && activeWorkspaceView === 'compare';
      if (!compareQueue.length || isOnCompareView) {
        dock.setAttribute('hidden', '');
        document.body.classList.remove('has-compare-dock');
        return;
      }
      dock.removeAttribute('hidden');
      document.body.classList.add('has-compare-dock');
      const dict = I18N[currentLang];
      const byId = new Map(allCompareCandidates.map(c => [c.person_id, c]));
      let html = '';
      compareQueue.forEach((id, i) => {
        const p = byId.get(id);
        const label = p ? formatPersonName(p) : id;
        html += '<span class="case-stat-pill">' +
          '<strong>' + (i === 0 ? 'A' : 'B') + ':</strong> ' + escapeHtml(label) +
          ' <button type="button" class="dock-remove-btn" onclick="toggleCompareCandidate(\\'' + escapeHtml(id) + '\\')" aria-label="Remove">×</button>' +
        '</span>';
      });
      if (compareQueue.length === 1) {
        html += '<span class="rep-meta">' + escapeHtml(dict.compare_pick_second || 'Pick 1 more representative to compare') + '</span>';
      }
      slots.innerHTML = html;
      if (goBtn) goBtn.disabled = compareQueue.length < 2;
    }

    async function runComparison() {
      const a = document.getElementById('compare-select-a')?.value || compareQueue[0] || '';
      const b = document.getElementById('compare-select-b')?.value || compareQueue[1] || '';
      const cont = document.getElementById('compare-results-container');
      if (!cont) return;
      const dict = I18N[currentLang];
      if (!a || !b) {
        cont.innerHTML = '<div class="empty-state">' + escapeHtml(dict.compare_empty_hint || 'Select any two representatives above (or click + Compare on any card) for a factual side-by-side comparison.') + '</div>';
        return;
      }
      if (a === b) {
        cont.innerHTML = '<div class="empty-state">' + escapeHtml(dict.compare_same_err || 'Please select two different representatives to compare.') + '</div>';
        return;
      }
      cont.innerHTML = '<div class="grid-2"><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card"></div></div>';
      try {
        const res = await fetch('/api/v1/compare?a=' + encodeURIComponent(a) + '&b=' + encodeURIComponent(b));
        const data = await res.json();
        if (!res.ok || !data.comparison || data.comparison.length < 2) {
          cont.innerHTML = '<div class="empty-state">' + escapeHtml(data.error || dict.no_results_found) + '</div>';
          return;
        }
        lastComparePayload = data.comparison;
        renderComparisonMatrix();
      } catch (err) {
        cont.innerHTML = '<div class="empty-state">' + escapeHtml(err.message) + '</div>';
      }
    }

    function renderComparisonMatrix() {
      const cont = document.getElementById('compare-results-container');
      if (!cont || !lastComparePayload || lastComparePayload.length < 2) return;
      const [itemA, itemB] = lastComparePayload;
      const dict = I18N[currentLang];

      const renderColHeader = (item, slotLbl) => {
        const p = item.person;
        const pName = formatPersonName(p);
        const office = formatOfficeName(p.currentOffice);
        const party = formatPartyName(p.party);
        const seat = p.constituency ? (p.constituency['name_' + currentLang] || p.constituency.name_en) : (p.localBody ? (p.localBody['name_' + currentLang] || p.localBody.name_en) : dict.statewide);
        return '<div class="compare-head-card">' +
          '<div class="rep-row">' +
            renderMonogramAvatar(p, 52) +
            '<div class="rep-details">' +
              '<span class="tier-label">' + escapeHtml(slotLbl) + '</span>' +
              '<h3 class="rep-name" style="margin:2px 0;">' + escapeHtml(pName) + '</h3>' +
              '<div class="rep-meta">' + escapeHtml(office) + ', ' + escapeHtml(party) + '</div>' +
              '<div class="rep-meta">' + escapeHtml(dict.seat_prefix) + escapeHtml(seat) + '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-link-action" style="margin-top:8px;padding-left:0;" onclick="viewProfile(\\'' + escapeHtml(p.person_id) + '\\')">' +
            '<span>' + escapeHtml(dict.view_full_profile) + '</span>' +
            svgIcon('arrowRight', 14) +
          '</button>' +
        '</div>';
      };

      const renderMetricRow = (label, valA, valB) =>
        '<div class="compare-metric-row">' +
          '<div class="compare-metric-lbl">' + escapeHtml(label) + '</div>' +
          '<div class="compare-metric-vals">' +
            '<div class="compare-cell"><span class="compare-slot-tag">A</span><div>' + valA + '</div></div>' +
            '<div class="compare-cell"><span class="compare-slot-tag">B</span><div>' + valB + '</div></div>' +
          '</div>' +
        '</div>';

      const formatAffAssets = (item) => {
        const aff = item.latest_affidavit;
        if (!aff) return '<span class="rep-meta">' + escapeHtml(dict.badge_pending) + '</span>';
        return '<strong class="tabular-num">' + escapeHtml(aff.declared_assets?.formatted_total || dict.badge_pending) + '</strong>' +
          '<div class="rep-meta tabular-num">' + escapeHtml(dict.liabilities_label) + ': ' + escapeHtml(aff.declared_liabilities?.formatted_total || dict.nil_text) + '</div>';
      };

      const formatAffEduIncome = (item) => {
        const aff = item.latest_affidavit;
        if (!aff) return '<span class="rep-meta">' + escapeHtml(dict.badge_pending) + '</span>';
        const inc = aff.declared_income?.self_inr ? ('₹' + aff.declared_income.self_inr.toLocaleString('en-IN')) : dict.badge_pending;
        return '<strong>' + escapeHtml(aff.education_level || dict.badge_pending) + '</strong>' +
          '<div class="rep-meta tabular-num">' + escapeHtml(dict.income_label || 'Income') + ': ' + escapeHtml(inc) + '</div>';
      };

      const formatCaseBreakdown = (item) => {
        const cs = item.case_stats || { total: 0, pending: 0, convicted: 0, resolved: 0 };
        if (cs.total === 0) {
          return '<span class="case-stat-pill is-resolved">' + escapeHtml(dict.cases_total_lbl || 'Total') + ': <strong>0</strong></span>';
        }
        return '<div class="cases-summary-bar" style="margin:0;">' +
          '<span class="case-stat-pill">' + escapeHtml(dict.cases_total_lbl || 'Total') + ': <strong>' + cs.total + '</strong></span>' +
          (cs.pending ? '<span class="case-stat-pill is-pending">' + escapeHtml(dict.cases_pending_lbl || 'Pending') + ': <strong>' + cs.pending + '</strong></span>' : '') +
          (cs.convicted ? '<span class="case-stat-pill is-convicted">' + escapeHtml(dict.cases_convicted_lbl || 'Convicted') + ': <strong>' + cs.convicted + '</strong></span>' : '') +
          (cs.resolved ? '<span class="case-stat-pill is-resolved">' + escapeHtml(dict.cases_resolved_lbl || 'Resolved') + ': <strong>' + cs.resolved + '</strong></span>' : '') +
        '</div>';
      };

      const formatElectionMetric = (item) => {
        const ct = item.latest_contest;
        if (!ct || !ct.result) return '<span class="rep-meta">' + escapeHtml(dict.no_data_level) + '</span>';
        const r = ct.result;
        const yr = ct.election?.election_year || '—';
        return '<strong class="tabular-num">' + escapeHtml(yr) + ': ' + escapeHtml(r.vote_share_pct ? r.vote_share_pct + '%' : 'N/A') + '</strong>' +
          '<div class="rep-meta tabular-num">' + (r.votes_received ? r.votes_received.toLocaleString('en-IN') + ' ' + escapeHtml(dict.votes_word || 'votes') : '') + (r.margin ? ' (+' + r.margin.toLocaleString('en-IN') + ')' : '') + '</div>';
      };

      const formatAchievementsMetric = (item) => {
        if (!item.achievements_count) return '<span class="rep-meta">0 (' + escapeHtml(dict.no_achievements_short || 'Official audit pending') + ')</span>';
        const first = item.achievements[0];
        const t = currentLang === 'en' ? first.title_en : (currentLang === 'hi' ? (first.title_hi || first.title_gu) : first.title_gu);
        return '<strong>' + item.achievements_count + ' ' + escapeHtml(dict.verified_lbl || 'Verified') + '</strong>' +
          '<div class="rep-meta">' + escapeHtml(t) + '</div>';
      };

      const formatLegMetric = (item) => {
        const leg = item.legislative_summary;
        if (!leg || !leg.detail) return '<span class="rep-meta">' + escapeHtml(dict.badge_pending) + '</span>';
        const d = leg.detail;
        if (d.attendance_pct !== undefined) {
          return '<strong class="tabular-num">' + d.attendance_pct + '% ' + escapeHtml(dict.attendance_word || 'Attendance') + '</strong>' +
            '<div class="rep-meta">' + (d.questions_raised !== undefined ? (escapeHtml(dict.questions_word || 'Questions') + ': ' + d.questions_raised) : escapeHtml(leg.session || '')) + '</div>';
        }
        if (d.utilized_pct !== undefined) {
          return '<strong class="tabular-num">' + d.utilized_pct + '% ' + escapeHtml(dict.mplads_word || 'MPLADS Utilized') + '</strong>' +
            '<div class="rep-meta">' + escapeHtml(leg.session || '') + '</div>';
        }
        return escapeHtml(leg.session || dict.official_record);
      };

      cont.innerHTML =
        '<div class="compare-headers-grid">' +
          renderColHeader(itemA, (dict.compare_label_a || 'Representative A')) +
          renderColHeader(itemB, (dict.compare_label_b || 'Representative B')) +
        '</div>' +
        '<div class="compare-table-card">' +
          renderMetricRow(dict.assets_label + ' / ' + dict.liabilities_label, formatAffAssets(itemA), formatAffAssets(itemB)) +
          renderMetricRow(dict.education_label + ' / ' + (dict.income_label || 'Income'), formatAffEduIncome(itemA), formatAffEduIncome(itemB)) +
          renderMetricRow(dict.cases_title, formatCaseBreakdown(itemA), formatCaseBreakdown(itemB)) +
          renderMetricRow(dict.electoral_history_title || 'Latest Election Result', formatElectionMetric(itemA), formatElectionMetric(itemB)) +
          renderMetricRow(dict.achievements_title, formatAchievementsMetric(itemA), formatAchievementsMetric(itemB)) +
          renderMetricRow(dict.legislature_title || 'Legislative Activity', formatLegMetric(itemA), formatLegMetric(itemB)) +
        '</div>';
    }
  `;
}
