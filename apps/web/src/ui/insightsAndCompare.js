// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Feature Modules (Production Hybrid M3 — Civic Quiet desktop + Editorial Ledger mobile):
// 1. Reusable Landing Scope Widgets (#landing-scope-kpis & #landing-scope-charts)
// 2. Interactive Gujarat 34-District & 182-Constituency Insights Explorer
// 3. Equal-Treatment Side-by-Side Representative Comparison + Neutral Presets + Floating Compare Dock

import { getSvgIcon } from './icons.js';

const CHIP_CHECK_SVG = '<span class="m3-chip-check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>';

export function renderInsightsSection() {
  return `
    <!-- Gujarat District & Constituency Insights Explorer -->
    <section id="section-insights" class="section-block" aria-labelledby="insights-title">
      <div class="section-head-inline">
        <div>
          <span class="folio-eyebrow" aria-hidden="true">03 / GUJARAT</span>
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
            <div class="region-filter-bar m3-chip-row" role="group" aria-label="Filter districts by region">
              <button type="button" class="m3-chip cases-filter-chip region-filter-chip active is-checked" data-region="all" aria-pressed="true" onclick="setInsightsRegion('all')">${CHIP_CHECK_SVG}<span data-i18n="reg_all">All (34)</span></button>
              <button type="button" class="m3-chip cases-filter-chip region-filter-chip" data-region="kachchh" aria-pressed="false" onclick="setInsightsRegion('kachchh')">${CHIP_CHECK_SVG}<span data-i18n="reg_kachchh">Kachchh</span></button>
              <button type="button" class="m3-chip cases-filter-chip region-filter-chip" data-region="north" aria-pressed="false" onclick="setInsightsRegion('north')">${CHIP_CHECK_SVG}<span data-i18n="reg_north">North Gujarat</span></button>
              <button type="button" class="m3-chip cases-filter-chip region-filter-chip" data-region="saurashtra" aria-pressed="false" onclick="setInsightsRegion('saurashtra')">${CHIP_CHECK_SVG}<span data-i18n="reg_saurashtra">Saurashtra</span></button>
              <button type="button" class="m3-chip cases-filter-chip region-filter-chip" data-region="central" aria-pressed="false" onclick="setInsightsRegion('central')">${CHIP_CHECK_SVG}<span data-i18n="reg_central">Central Gujarat</span></button>
              <button type="button" class="m3-chip cases-filter-chip region-filter-chip" data-region="south" aria-pressed="false" onclick="setInsightsRegion('south')">${CHIP_CHECK_SVG}<span data-i18n="reg_south">South Gujarat</span></button>
            </div>
          </div>
          <div id="gujarat-district-cartogram" class="district-cartogram-grid" role="region" aria-label="Interactive Gujarat 34 Districts Selector"></div>
          <div class="cartogram-legend" style="display:flex;flex-wrap:wrap;gap:10px 16px;margin-top:12px;font-size:0.75rem;color:var(--on-surface-muted,var(--text-muted));">
            <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:10px;height:10px;border-radius:3px;border:1.5px solid var(--seal,var(--seal-accent));background:var(--seal-container,rgba(212,132,114,0.16));display:inline-block;"></span><span data-i18n="kpi_vav_note">Vav-Tharad (Oct 2025)</span></span>
            <span style="display:inline-flex;align-items:center;gap:6px;"><span style="width:8px;height:8px;border-radius:50%;background:var(--on-surface-2,var(--text-secondary));display:inline-block;"></span><span data-i18n="insights_dom_party_hint">Dot indicates largest party count</span></span>
          </div>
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
          <span class="folio-eyebrow" aria-hidden="true">05 / COMPARE</span>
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
          <div class="m3-field m3-field--select field">
            <div class="m3-field-box">
              <select id="compare-select-a" class="m3-field-control" aria-label="Select Representative A for comparison" onchange="onCompareSelectChange()"></select>
              <label class="m3-field-label is-floating" for="compare-select-a" data-i18n="compare_label_a">Representative A</label>
              <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
            </div>
          </div>
          <div class="compare-swap-col">
            <button type="button" class="btn-secondary m3-btn m3-btn--tonal compare-swap-btn" id="btn-swap-compare" onclick="swapCompareSelections()" aria-label="Swap Representative A and B" data-tooltip="Swap A and B">
              ${getSvgIcon('compare', 16)}
              <span data-i18n="compare_swap_btn">Swap</span>
            </button>
          </div>
          <div class="m3-field m3-field--select field">
            <div class="m3-field-box">
              <select id="compare-select-b" class="m3-field-control" aria-label="Select Representative B for comparison" onchange="onCompareSelectChange()"></select>
              <label class="m3-field-label is-floating" for="compare-select-b" data-i18n="compare_label_b">Representative B</label>
              <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
            </div>
          </div>
        </div>
        <div class="compare-actions-row">
          <button type="button" class="btn-primary m3-btn m3-btn--filled" id="btn-run-compare" onclick="runComparison()">
            ${getSvgIcon('scales', 15)}
            <span data-i18n="compare_run_btn">Compare</span>
          </button>
          <button type="button" class="btn-secondary m3-btn m3-btn--outlined" id="btn-clear-compare" onclick="clearComparison()" data-i18n="compare_clear_btn">Reset</button>
        </div>
        <div class="compare-presets-bar m3-chip-row" role="group" aria-label="Quick comparison presets">
          <span class="quick-picks-label" data-i18n="compare_presets_label">Neutral examples:</span>
          <button type="button" class="quick-pick-chip m3-chip" onclick="applyComparePreset('p-bhupendra-patel', 'p-amit-chavda')" data-i18n="cmp_preset_1">Chief Minister &amp; Opposition Leader</button>
          <button type="button" class="quick-pick-chip m3-chip" onclick="applyComparePreset('p-harsh-sanghavi', 'p-chaitar-vasava')" data-i18n="cmp_preset_2">Cabinet Minister &amp; Opposition MLA</button>
          <button type="button" class="quick-pick-chip m3-chip" onclick="applyComparePreset('p-amit-shah', 'p-geniben-thakor')" data-i18n="cmp_preset_3">Gandhinagar &amp; Banaskantha MPs</button>
        </div>
      </div>

      <div id="compare-results-container" class="compare-results-wrap" aria-live="polite"></div>
    </section>`;
}

export function renderCompareDock() {
  return `
    <aside id="compare-dock" class="compare-dock m3-compare-dock" role="region" aria-label="Representative comparison tray" hidden>
      <div class="compare-dock-inner">
        <div class="compare-dock-slots" id="compare-dock-slots"></div>
        <div class="compare-dock-actions">
          <button type="button" class="btn-primary btn-sm m3-btn m3-btn--filled m3-btn--sm" id="btn-dock-compare" onclick="openCompareSection()">
            ${getSvgIcon('compare', 14)}
            <span data-i18n="compare_dock_go">Compare Now</span>
          </button>
          <button type="button" class="icon-close-btn m3-icon-btn" style="min-width:36px;min-height:36px;" onclick="clearCompareQueue()" aria-label="Clear compare tray" data-tooltip="Clear">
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

    function insightsPartyColor(abbr) {
      const a = String(abbr || '').toUpperCase();
      if (a === 'BJP') return 'var(--chart-1, #D49164)';
      if (a === 'INC') return 'var(--chart-2, #6DA8C9)';
      if (a === 'AAP') return 'var(--chart-3, #6BB8A8)';
      if (a === 'SP') return 'var(--chart-4, #A69CC7)';
      return 'var(--chart-5, #8E98A7)';
    }

    function insightsDominantParty(partyCounts) {
      let best = 'IND';
      let max = -1;
      Object.keys(partyCounts || {}).forEach(k => {
        if (partyCounts[k] > max) {
          max = partyCounts[k];
          best = k;
        }
      });
      return best;
    }

    function insightsTri(en, gu, hi) {
      if (currentLang === 'gu') return gu;
      if (currentLang === 'hi') return hi;
      return en;
    }

    // Pure-SVG Donut Chart (color-blind-safe semantic tokens, accessible tooltips)
    function renderInsightsSvgDonut(segments, opts) {
      opts = opts || {};
      const segs = (segments || []).filter(s => Number(s.value) > 0);
      const total = segs.reduce((sum, s) => sum + Number(s.value), 0) || 1;
      const size = opts.size || 156;
      const stroke = opts.stroke || 22;
      const r = (size - stroke) / 2;
      const c = 2 * Math.PI * r;
      const cx = size / 2;
      const cy = size / 2;
      let offset = 0;

      const paths = segs.map(s => {
        const val = Number(s.value);
        const pct = val / total;
        const len = Math.max(0, pct * c - (segs.length > 1 ? 2 : 0));
        const tip = s.label + ': ' + val + ' (' + (pct * 100).toFixed(1) + '%)';
        const el = '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="' + s.color + '" stroke-width="' + stroke + '"' +
          ' stroke-dasharray="' + len.toFixed(2) + ' ' + c.toFixed(2) + '" stroke-dashoffset="' + (-offset).toFixed(2) + '"' +
          ' transform="rotate(-90 ' + cx + ' ' + cy + ')" tabindex="0" data-tooltip="' + escapeHtml(tip) + '" aria-label="' + escapeHtml(tip) + '" style="cursor:pointer;transition:opacity 160ms ease;" />';
        offset += pct * c;
        return el;
      }).join('');

      const legend = segs.map(s => {
        const pct = ((Number(s.value) / total) * 100).toFixed(1);
        return '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:0.82rem;line-height:1.4;color:var(--on-surface-2,var(--text-secondary));">' +
          '<span style="display:inline-flex;align-items:center;gap:7px;min-width:0;">' +
            '<span style="width:9px;height:9px;border-radius:3px;flex-shrink:0;background:' + s.color + ';"></span>' +
            '<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(s.label) + '</span>' +
          '</span>' +
          '<span class="tabular-num" style="font-weight:700;color:var(--on-surface-1,var(--text-primary));white-space:nowrap;">' + s.value + ' <span style="font-weight:500;color:var(--on-surface-muted,var(--text-muted));">(' + pct + '%)</span></span>' +
        '</div>';
      }).join('');

      return '<div class="m3-donut-wrap" style="display:flex;align-items:center;gap:18px;flex-wrap:wrap;">' +
        '<div style="position:relative;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">' +
          '<svg width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + escapeHtml(opts.ariaLabel || 'Distribution chart') + '">' +
            '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="var(--surface-4,var(--bg-subtle))" stroke-width="' + stroke + '" />' +
            paths +
          '</svg>' +
          '<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;pointer-events:none;text-align:center;">' +
            '<span class="tabular-num" style="font-family:var(--font-display,inherit);font-size:1.45rem;font-weight:700;line-height:1.1;color:var(--on-surface-1,var(--text-primary));">' + escapeHtml(String(opts.centerValue !== undefined ? opts.centerValue : total)) + '</span>' +
            (opts.centerLabel ? '<span style="font-size:0.7rem;font-weight:600;color:var(--on-surface-muted,var(--text-muted));margin-top:2px;">' + escapeHtml(opts.centerLabel) + '</span>' : '') +
          '</div>' +
        '</div>' +
        '<div style="display:flex;flex-direction:column;gap:7px;flex:1 1 150px;min-width:140px;">' + legend + '</div>' +
      '</div>';
    }

    // Pure-CSS/HTML Accessible Stacked Bar (sharp tabular inline legend)
    function renderInsightsStackedBar(segments, opts) {
      opts = opts || {};
      const segs = (segments || []).filter(s => Number(s.value) > 0);
      const total = segs.reduce((sum, s) => sum + Number(s.value), 0) || 1;
      const bar = '<div class="m3-stacked-bar" role="img" aria-label="' + escapeHtml(opts.ariaLabel || 'Breakdown bar') + '" style="display:flex;width:100%;height:14px;border-radius:9999px;overflow:hidden;background:var(--surface-4,var(--bg-subtle));gap:2px;">' +
        segs.map(s => {
          const pct = (Number(s.value) / total) * 100;
          const tip = s.label + ': ' + s.value + ' (' + pct.toFixed(1) + '%)';
          return '<div tabindex="0" style="width:' + pct.toFixed(2) + '%;height:100%;min-width:3px;background:' + s.color + ';cursor:pointer;" data-tooltip="' + escapeHtml(tip) + '" aria-label="' + escapeHtml(tip) + '"></div>';
        }).join('') +
      '</div>';
      const legend = opts.showLegend === false ? '' :
        '<div style="display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:8px;font-size:0.78rem;color:var(--on-surface-2,var(--text-secondary));">' +
        segs.map(s => {
          const pct = ((Number(s.value) / total) * 100).toFixed(1);
          return '<span style="display:inline-flex;align-items:center;flex-wrap:wrap;gap:4px 5px;min-width:0;">' +
            '<span style="width:8px;height:8px;border-radius:2px;flex-shrink:0;background:' + s.color + ';display:inline-block;"></span>' +
            '<span>' + escapeHtml(s.label) + '</span> ' +
            '<strong class="tabular-num" style="color:var(--on-surface-1,var(--text-primary));">' + s.value + '</strong>' +
            '<span class="tabular-num" style="color:var(--on-surface-muted,var(--text-muted));">(' + pct + '%)</span>' +
          '</span>';
        }).join('') +
        '</div>';
      return '<div style="width:100%;">' + bar + legend + '</div>';
    }

    function renderInsightsStatTile(label, value, sub, opts) {
      opts = opts || {};
      const sealStyle = opts.seal
        ? 'background:var(--seal-container,rgba(212,132,114,0.16));border-color:rgba(212,132,114,0.34);'
        : '';
      const valColor = opts.seal ? 'color:var(--on-seal-container,var(--seal-accent));' : '';
      const badgeHtml = opts.badge
        ? '<span style="font-size:0.68rem;font-weight:700;padding:2px 7px;border-radius:9999px;background:var(--seal-container,rgba(212,132,114,0.16));color:var(--on-seal-container,var(--seal-accent));white-space:nowrap;">' + escapeHtml(opts.badge) + '</span>'
        : '';
      return '<div class="insight-kpi-card hub-stat-tile" style="border-radius:20px;' + sealStyle + '">' +
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
          '<span class="insight-kpi-label">' + escapeHtml(label) + '</span>' + badgeHtml +
        '</div>' +
        '<div class="insight-kpi-val tabular-num" style="' + valColor + '">' + escapeHtml(String(value)) + '</div>' +
        (sub ? '<span class="rep-meta">' + escapeHtml(sub) + '</span>' : '') +
      '</div>';
    }

    // Reusable Landing Scope Widgets (Direction C compact stat tiles + pure-SVG charts from live /api/v1/insights)
    function renderLandingScopeWidgets() {
      if (!insightsData || !insightsData.statewide_summary) return;
      const s = insightsData.statewide_summary;
      const dict = I18N[currentLang] || {};
      const totalLocalBodies = (insightsData.districts || []).reduce((acc, d) => acc + Number(d.local_bodies_count || 0), 0);
      const womenPct = s.total_vidhan_sabha_seats
        ? ((Number(s.women_mlas_count || 0) / s.total_vidhan_sabha_seats) * 100).toFixed(1)
        : '0.0';

      const landingKpi = document.getElementById('landing-scope-kpis');
      if (landingKpi) {
        landingKpi.innerHTML =
          renderInsightsStatTile(
            dict.kpi_districts || insightsTri('Districts', 'જિલ્લા', 'ज़िले'),
            s.total_districts,
            dict.kpi_vav_note || insightsTri('Includes Vav-Tharad (Oct 2025)', 'વાવ-થરાદ (ઓક્ટો 2025) સહિત', 'वाव-थराद (अक्टूबर 2025) सहित'),
            { badge: '2025 +1' }
          ) +
          renderInsightsStatTile(
            dict.kpi_vs_seats || insightsTri('Vidhan Sabha MLAs', 'વિધાનસભા ધારાસભ્યો', 'विधानसभा विधायक'),
            s.total_vidhan_sabha_seats,
            (dict.res_gen_short || 'GEN') + ' ' + s.reservation_split.GEN + ' · ' + (dict.res_st_short || 'ST') + ' ' + s.reservation_split.ST + ' · ' + (dict.res_sc_short || 'SC') + ' ' + s.reservation_split.SC
          ) +
          renderInsightsStatTile(
            dict.kpi_parliament || insightsTri('LS + RS MPs', 'LS + RS સાંસદો', 'LS + RS सांसद'),
            s.total_lok_sabha_seats + ' + ' + s.total_rajya_sabha_seats,
            (dict.ls_label || 'Lok Sabha') + ' ' + s.total_lok_sabha_seats + ' · ' + (dict.rs_label || 'Rajya Sabha') + ' ' + s.total_rajya_sabha_seats
          ) +
          renderInsightsStatTile(
            insightsTri('Women MLAs', 'મહિલા ધારાસભ્યો', 'महिला विधायक'),
            s.women_mlas_count,
            womenPct + '% ' + insightsTri('of 182 seats', '182 બેઠકોમાંથી', '182 सीटों में से') + (totalLocalBodies ? (' · ' + totalLocalBodies + ' ' + insightsTri('local bodies', 'સ્થાનિક સંસ્થાઓ', 'स्थानीय निकाय')) : '')
          );
      }

      const landingCharts = document.getElementById('landing-scope-charts');
      if (landingCharts) {
        const partySegs = (s.party_breakdown_mlas || []).map(pb => ({
          label: pb.abbreviation,
          value: pb.count,
          color: insightsPartyColor(pb.abbreviation)
        }));
        const resSegs = [
          { label: dict.res_gen_short || 'GEN', value: s.reservation_split.GEN, color: 'var(--primary, var(--accent))' },
          { label: dict.res_st_short || 'ST', value: s.reservation_split.ST, color: 'var(--chart-6, #D4B46A)' },
          { label: dict.res_sc_short || 'SC', value: s.reservation_split.SC, color: 'var(--chart-3, #6BB8A8)' }
        ];
        const caseSegs = [
          { label: insightsTri('Declared ≥1 case', '≥1 કેસ જાહેર', '≥1 मामला घोषित'), value: s.mlas_with_declared_cases, color: 'var(--status-trial-fg, #EAC373)' },
          { label: insightsTri('Zero declared', 'શૂન્ય જાહેર', 'शून्य घोषित'), value: s.mlas_zero_cases, color: 'var(--status-resolved-fg, #84D4C6)' }
        ];

        landingCharts.innerHTML =
          '<article class="chart-card" style="margin-bottom:0;min-width:0;border-radius:24px;background:var(--surface-3,var(--bg-surface));border:1px solid var(--outline-variant,var(--border-subtle));">' +
            '<div class="chart-title" style="display:flex;align-items:center;gap:8px;">' + svgIcon('barChart', 16) + '<span>' + escapeHtml(dict.insights_party_chart || insightsTri('15th Assembly Party Split', '15મી વિધાનસભા પક્ષ વિભાજન', '15वीं विधानसभा दल विभाजन')) + '</span></div>' +
            renderInsightsSvgDonut(partySegs, { size: 152, stroke: 22, centerValue: s.total_vidhan_sabha_seats, centerLabel: 'MLAs', ariaLabel: 'Party seat distribution' }) +
          '</article>' +
          '<article class="chart-card" style="margin-bottom:0;min-width:0;border-radius:24px;background:var(--surface-3,var(--bg-surface));border:1px solid var(--outline-variant,var(--border-subtle));display:flex;flex-direction:column;justify-content:space-between;gap:16px;">' +
            '<div style="min-width:0;">' +
              '<div class="chart-title" style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">' + svgIcon('landmark', 16) + '<span>' + escapeHtml(insightsTri('Assembly Seat Reservations', 'બેઠક અનામત', 'सीट आरक्षण')) + '</span></div>' +
              renderInsightsStackedBar(resSegs, { ariaLabel: 'Assembly seat reservations' }) +
            '</div>' +
            '<div style="height:1px;background:var(--outline-variant,var(--border-subtle));"></div>' +
            '<div style="min-width:0;">' +
              '<div class="chart-title" style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">' + svgIcon('scales', 16) + '<span>' + escapeHtml(insightsTri('Form 26 Case Disclosures', 'Form 26 કેસ જાહેરાતો', 'Form 26 मामले घोषणाएं')) + ' (' + s.total_legal_cases_tracked + ' ' + escapeHtml(insightsTri('tracked', 'ટ્રેક', 'ट्रैक')) + ')</span></div>' +
              renderInsightsStackedBar(caseSegs, { ariaLabel: 'Form 26 disclosures across 182 MLAs' }) +
            '</div>' +
          '</article>';
      }
    }

    async function loadInsightsData() {
      try {
        const res = await fetch('/api/v1/insights');
        if (!res.ok) return;
        insightsData = await res.json();
        renderInsightsUI();
        renderLandingScopeWidgets();
      } catch (err) {
        console.error('Failed to load insights:', err);
      }
    }

    function setInsightsRegion(region) {
      activeInsightsRegion = region || 'all';
      document.querySelectorAll('#section-insights .region-filter-chip').forEach(btn => {
        const isAct = btn.getAttribute('data-region') === activeInsightsRegion;
        btn.classList.toggle('active', isAct);
        btn.classList.toggle('is-checked', isAct);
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
        switchWorkspaceView('finder');
      }
      if (typeof switchFinderTab === 'function') {
        switchFinderTab('locate');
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
      const dict = I18N[currentLang] || {};

      // Keep Landing scope tiles & charts synced whenever language changes
      renderLandingScopeWidgets();

      const kpiEl = document.getElementById('insights-kpi-strip');
      if (kpiEl) {
        kpiEl.innerHTML =
          renderInsightsStatTile(
            dict.kpi_districts || 'Gujarat Districts',
            s.total_districts,
            dict.kpi_vav_note || 'Includes Vav-Tharad (Oct 2025)',
            { badge: '2025 +1' }
          ) +
          renderInsightsStatTile(
            dict.kpi_vs_seats || 'Vidhan Sabha Seats',
            s.total_vidhan_sabha_seats,
            (dict.res_gen_short || 'GEN') + ' ' + s.reservation_split.GEN + ', ' + (dict.res_sc_short || 'SC') + ' ' + s.reservation_split.SC + ', ' + (dict.res_st_short || 'ST') + ' ' + s.reservation_split.ST
          ) +
          renderInsightsStatTile(
            dict.kpi_parliament || 'Parliament MPs',
            s.total_lok_sabha_seats + s.total_rajya_sabha_seats,
            (dict.ls_label || 'Lok Sabha') + ' ' + s.total_lok_sabha_seats + ', ' + (dict.rs_label || 'Rajya Sabha') + ' ' + s.total_rajya_sabha_seats
          ) +
          renderInsightsStatTile(
            dict.kpi_form26 || 'Form 26 Case Disclosures',
            s.mlas_with_declared_cases + ' / ' + s.total_vidhan_sabha_seats,
            s.total_legal_cases_tracked + ' ' + (dict.kpi_cases_tracked || 'cases tracked, ') + s.women_mlas_count + ' ' + (dict.kpi_women_mlas || 'women MLAs')
          );
      }

      const barsEl = document.getElementById('insights-bars-row');
      if (barsEl) {
        const partySegs = (s.party_breakdown_mlas || []).map(pb => ({
          label: (currentLang === 'en' ? pb.abbreviation : (pb['name_' + currentLang] || pb.abbreviation)),
          value: pb.count,
          color: insightsPartyColor(pb.abbreviation)
        }));

        const resTotal = s.total_vidhan_sabha_seats || 182;
        const resSegs = [
          { label: dict.res_gen_lbl || 'General (GEN)', value: s.reservation_split.GEN, color: 'var(--primary, var(--accent))' },
          { label: dict.res_st_lbl || 'Scheduled Tribe (ST)', value: s.reservation_split.ST, color: 'var(--chart-6, #D4B46A)' },
          { label: dict.res_sc_lbl || 'Scheduled Caste (SC)', value: s.reservation_split.SC, color: 'var(--chart-3, #6BB8A8)' }
        ];
        const caseSegs = [
          { label: dict.kpi_zero_cases || 'Zero Declared (Form 26)', value: s.mlas_zero_cases, color: 'var(--status-resolved-fg, #84D4C6)' },
          { label: dict.kpi_with_cases || 'Declared ≥1 Case', value: s.mlas_with_declared_cases, color: 'var(--status-trial-fg, #EAC373)' }
        ];

        barsEl.innerHTML =
          '<div class="chart-card" style="margin-bottom:0;">' +
            '<div class="chart-title" style="display:flex;align-items:center;gap:8px;margin-bottom:12px;">' + svgIcon('barChart', 16) + ' <span>' + escapeHtml(dict.insights_party_chart || '15th Gujarat Assembly — Party Seat Split (182 Seats)') + '</span></div>' +
            renderInsightsSvgDonut(partySegs, { size: 160, stroke: 22, centerValue: resTotal, centerLabel: 'MLAs', ariaLabel: '15th Assembly party seat distribution' }) +
          '</div>' +
          '<div class="chart-card" style="margin-bottom:0;display:flex;flex-direction:column;justify-content:space-between;gap:16px;">' +
            '<div>' +
              '<div class="chart-title" style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">' + svgIcon('landmark', 16) + ' <span>' + escapeHtml(dict.insights_res_chart || 'Reservation & Form 26 Transparency Overview') + '</span></div>' +
              renderInsightsStackedBar(resSegs, { ariaLabel: 'Assembly reservation breakdown' }) +
            '</div>' +
            '<div style="height:1px;background:var(--outline-variant,var(--border-subtle));"></div>' +
            '<div>' +
              '<div class="rep-meta" style="margin-bottom:8px;font-weight:600;">' + escapeHtml(insightsTri('Form 26 disclosures across 182 sitting MLAs', '182 ધારાસભ્યોની Form 26 જાહેરાતો', '182 विधायकों की Form 26 घोषणाएं')) + '</div>' +
              renderInsightsStackedBar(caseSegs, { ariaLabel: 'Form 26 case disclosures breakdown' }) +
            '</div>' +
          '</div>';
      }

      renderInsightsCartogramAndDetail();
    }

    function renderInsightsCartogramAndDetail() {
      if (!insightsData || !insightsData.districts) return;
      const dict = I18N[currentLang] || {};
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
        const domParty = insightsDominantParty(d.party_counts);
        const seatLabel = d.ac_count === 1 ? (dict.seat_singular || 'Seat') : (dict.seats_short || 'Seats');
        const tip = dName + ' — ' + d.ac_count + ' ' + seatLabel + (d.is_new_2025 ? ' · Oct 2025 Gazette' : '');
        tilesHtml += '<button type="button" class="district-tile' + (active ? ' is-selected' : '') + (d.is_new_2025 ? ' is-new' : '') + '"' +
          styleAttr +
          ' data-tooltip="' + escapeHtml(tip) + '"' +
          ' onclick="selectInsightsDistrict(\\'' + escapeHtml(d.unit_id) + '\\')" aria-pressed="' + (active ? 'true' : 'false') + '">' +
          '<span class="dtile-name">' + escapeHtml(dName) + '</span>' +
          '<span class="dtile-meta" style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:4px;">' +
            '<span class="tabular-num">' + d.ac_count + ' ' + escapeHtml(seatLabel) + (d.is_new_2025 ? ' *' : '') + '</span>' +
            '<span aria-hidden="true" style="width:7px;height:7px;border-radius:50%;flex-shrink:0;background:' + insightsPartyColor(domParty) + ';"></span>' +
          '</span>' +
        '</button>';
      });
      cartEl.innerHTML = tilesHtml;

      const dist = insightsData.districts.find(d => d.unit_id === selectedInsightsDistrictId) || visibleDists[0];
      if (!dist) {
        detEl.innerHTML = '<div class="empty-state">' + escapeHtml(dict.no_results_found || 'No matching items found.') + '</div>';
        return;
      }

      const dTitle = currentLang === 'en' ? dist.name_en : (currentLang === 'hi' ? (dist.name_hi || dist.name_en) : (dist.name_gu || dist.name_en));
      const dPartySegs = Object.entries(dist.party_counts || {})
        .sort((a, b) => b[1] - a[1])
        .map(([abbr, cnt]) => ({ label: abbr, value: cnt, color: insightsPartyColor(abbr) }));

      let acListHtml = '';
      (dist.constituencies || []).forEach(ac => {
        const acName = currentLang === 'en' ? ac.name_en : (currentLang === 'hi' ? (ac.name_hi || ac.name_en) : (ac.name_gu || ac.name_en));
        const mla = ac.mla;
        const mlaName = mla
          ? (currentLang === 'en' ? mla.canonical_name_en : (currentLang === 'hi' ? (mla.canonical_name_hi || mla.canonical_name_en) : (mla.canonical_name_gu || mla.canonical_name_en)))
          : (dict.badge_pending || 'Pending');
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
            (mla ? '<button type="button" class="btn-secondary btn-xs" onclick="viewProfile(\\'' + escapeHtml(mla.person_id) + '\\')">' + escapeHtml(dict.details || 'Details') + '</button>' : '') +
            (mla ? '<button type="button" class="btn-compare-toggle' + (inCompare ? ' is-added' : '') + '" onclick="toggleCompareCandidate(\\'' + escapeHtml(mla.person_id) + '\\')">' + (inCompare ? ('✓ ' + escapeHtml(dict.compared_added || 'Added')) : ('+ ' + escapeHtml(dict.compare_short || 'Compare'))) + '</button>' : '') +
          '</div>' +
        '</div>';
      });

      detEl.innerHTML =
        '<div class="insights-detail-head">' +
          '<div>' +
            '<h3 style="margin:0;">' + escapeHtml(dTitle) + '</h3>' +
            '<div class="rep-meta tabular-num" style="margin-top:4px;">' +
              dist.ac_count + ' ' + escapeHtml(dict.kpi_vs_seats || 'Vidhan Sabha Seats') +
              ' (GEN ' + dist.reservation_counts.GEN + ', SC ' + dist.reservation_counts.SC + ', ST ' + dist.reservation_counts.ST + ')' +
              (dist.local_bodies_count ? ' — ' + dist.local_bodies_count + ' ' + escapeHtml(dict.local_bodies_lbl || 'Local Bodies') : '') +
            '</div>' +
          '</div>' +
          (dist.is_new_2025 ? '<span class="tier-badge badge-verified" style="background:var(--seal-container,rgba(212,132,114,0.16));color:var(--on-seal-container,var(--seal-accent));">Oct 2025 Gazette</span>' : '') +
        '</div>' +
        '<div style="margin:12px 0;">' + renderInsightsStackedBar(dPartySegs, { ariaLabel: dTitle + ' party split' }) + '</div>' +
        '<div class="insights-ac-scroll">' + acListHtml + '</div>';
    }

    // -----------------------------------------------------------------------
    // Side-by-Side Representative Comparison (Equal Treatment, Neutral Tones)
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
      const dict = I18N[currentLang] || {};
      const prevA = compareQueue[0] || selA.value || '';
      const prevB = compareQueue[1] || selB.value || '';

      const buildOptions = (sel, selectedId) => {
        sel.innerHTML = '<option value="">' + escapeHtml(dict.compare_pick_prompt || 'Select representative...') + '</option>';
        allCompareCandidates.forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.person_id;
          const pName = formatPersonName(p);
          const seat = p.constituency ? (p.constituency['name_' + currentLang] || p.constituency.name_en) : (p.localBody ? (p.localBody['name_' + currentLang] || p.localBody.name_en) : (dict.statewide || 'Statewide'));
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
      const dict = I18N[currentLang] || {};
      if (a && b && a !== b) {
        runComparison();
      } else if (a && b && a === b) {
        const cont = document.getElementById('compare-results-container');
        if (cont) cont.innerHTML = '<div class="empty-state">' + escapeHtml(dict.compare_same_err || 'Please select two different representatives to compare.') + '</div>';
      } else {
        const cont = document.getElementById('compare-results-container');
        if (cont) cont.innerHTML = '<div class="empty-state">' + escapeHtml(dict.compare_empty_hint || 'Select any two representatives above (or click + Compare on any card) for a factual side-by-side comparison.') + '</div>';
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
      let added = false;
      if (idx !== -1) {
        compareQueue.splice(idx, 1);
      } else {
        if (compareQueue.length >= 2) compareQueue.shift();
        compareQueue.push(personId);
        added = true;
      }
      const selA = document.getElementById('compare-select-a');
      const selB = document.getElementById('compare-select-b');
      if (selA) selA.value = compareQueue[0] || '';
      if (selB) selB.value = compareQueue[1] || '';
      renderCompareDockUI();
      if (typeof renderInsightsCartogramAndDetail === 'function') renderInsightsCartogramAndDetail();
      if (typeof refreshDirectoryCompareButtons === 'function') refreshDirectoryCompareButtons();
      if (typeof showSnackbar === 'function') {
        const byId = new Map(allCompareCandidates.map(c => [c.person_id, c]));
        const label = byId.has(personId) ? formatPersonName(byId.get(personId)) : personId;
        if (added && compareQueue.length === 2) {
          showSnackbar(label + ' ' + insightsTri('added to compare', 'સરખામણીમાં ઉમેરાયું', 'तुलना में जुड़ा'), (I18N[currentLang] || {}).compare_dock_go || 'Compare', openCompareSection);
        } else if (added) {
          showSnackbar(label + ' ' + insightsTri('added — pick 1 more', 'ઉમેરાયું — વધુ 1 પસંદ કરો', 'जुड़ा — 1 और चुनें'));
        }
      }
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
      if (cont) cont.innerHTML = '<div class="empty-state">' + escapeHtml((I18N[currentLang] || {}).compare_empty_hint || 'Select any two representatives above (or click + Compare on any card) for a factual side-by-side comparison.') + '</div>';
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
        dock.classList.remove('is-visible');
        document.body.classList.remove('has-compare-dock');
        return;
      }
      dock.removeAttribute('hidden');
      dock.classList.add('is-visible');
      document.body.classList.add('has-compare-dock');
      const dict = I18N[currentLang] || {};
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
      const dict = I18N[currentLang] || {};
      if (!a || !b) {
        cont.innerHTML = '<div class="empty-state">' + escapeHtml(dict.compare_empty_hint || 'Select any two representatives above (or click + Compare on any card) for a factual side-by-side comparison.') + '</div>';
        return;
      }
      if (a === b) {
        cont.innerHTML = '<div class="empty-state">' + escapeHtml(dict.compare_same_err || 'Please select two different representatives to compare.') + '</div>';
        return;
      }
      cont.innerHTML = '<div class="m3-progress-linear" role="progressbar" aria-label="Loading comparison" style="margin:12px 0;"><div class="m3-progress-linear-bar"></div></div><div class="grid-2"><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card"></div></div>';
      try {
        const res = await fetch('/api/v1/compare?a=' + encodeURIComponent(a) + '&b=' + encodeURIComponent(b));
        const data = await res.json();
        if (!res.ok || !data.comparison || data.comparison.length < 2) {
          cont.innerHTML = '<div class="empty-state">' + escapeHtml(data.error || dict.no_results_found || 'No matching records found.') + '</div>';
          return;
        }
        lastComparePayload = data.comparison;
        renderComparisonMatrix();
      } catch (err) {
        cont.innerHTML = '<div class="empty-state">' + escapeHtml(err.message) + '</div>';
      }
    }

    // Safe numeric/label reader handling nested Form 26 objects & data_not_yet_available status
    function readCompareMoney(obj, pendingLabel, nilLabel) {
      if (obj === null || obj === undefined || obj === '') return { num: 0, text: pendingLabel, hasValue: false };
      if (typeof obj === 'object') {
        if (obj.status === 'data_not_yet_available') return { num: 0, text: pendingLabel, hasValue: false };
        if (obj.total_inr !== undefined && obj.total_inr !== null) {
          return {
            num: Number(obj.total_inr) || 0,
            text: obj.formatted_total || ('₹' + Number(obj.total_inr).toLocaleString('en-IN')),
            hasValue: true
          };
        }
        if (obj.self_inr !== undefined && obj.self_inr !== null) {
          return {
            num: Number(obj.self_inr) || 0,
            text: '₹' + Number(obj.self_inr).toLocaleString('en-IN') + (obj.financial_year ? ' (' + obj.financial_year + ')' : ''),
            hasValue: true
          };
        }
        return { num: 0, text: pendingLabel, hasValue: false };
      }
      const n = Number(obj);
      if (Number.isFinite(n)) return { num: n, text: n === 0 ? nilLabel : ('₹' + n.toLocaleString('en-IN')), hasValue: true };
      return { num: 0, text: String(obj), hasValue: false };
    }

    function renderComparisonMatrix() {
      const cont = document.getElementById('compare-results-container');
      if (!cont || !lastComparePayload || lastComparePayload.length < 2) return;
      const [itemA, itemB] = lastComparePayload;
      const dict = I18N[currentLang] || {};
      const pendingLbl = dict.badge_pending || insightsTri('Pending digitization', 'ડિજિટાઇઝેશન બાકી', 'डिजिटलीकरण लंबित');
      const nilLbl = dict.nil_text || '₹0';

      const renderColHeader = (item, slotLbl) => {
        const p = item.person;
        const pName = formatPersonName(p);
        const office = formatOfficeName(p.currentOffice);
        const party = formatPartyName(p.party);
        const seat = p.constituency ? (p.constituency['name_' + currentLang] || p.constituency.name_en) : (p.localBody ? (p.localBody['name_' + currentLang] || p.localBody.name_en) : (dict.statewide || 'Statewide'));
        return '<div class="compare-head-card">' +
          '<div class="rep-row">' +
            renderMonogramAvatar(p, 52) +
            '<div class="rep-details">' +
              '<span class="tier-label">' + escapeHtml(slotLbl) + '</span>' +
              '<h3 class="rep-name" style="margin:2px 0;">' + escapeHtml(pName) + '</h3>' +
              '<div class="rep-meta">' + escapeHtml(office) + ', ' + escapeHtml(party) + '</div>' +
              '<div class="rep-meta">' + escapeHtml(dict.seat_prefix || '') + escapeHtml(seat) + '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="btn-link-action" style="margin-top:8px;padding-left:0;" onclick="viewProfile(\\'' + escapeHtml(p.person_id) + '\\')">' +
            '<span>' + escapeHtml(dict.view_full_profile || 'Open Dossier') + '</span>' +
            svgIcon('arrowRight', 14) +
          '</button>' +
        '</div>';
      };

      const renderMetricRow = (label, valA, valB) =>
        '<div class="compare-metric-row">' +
          '<div class="compare-metric-lbl">' + escapeHtml(label) + '</div>' +
          '<div class="compare-metric-vals">' +
            '<div class="compare-cell"><span class="compare-slot-tag">A</span><div style="min-width:0;flex:1;">' + valA + '</div></div>' +
            '<div class="compare-cell"><span class="compare-slot-tag">B</span><div style="min-width:0;flex:1;">' + valB + '</div></div>' +
          '</div>' +
        '</div>';

      const neutralBar = (num, maxVal, tone) => {
        if (!maxVal || maxVal <= 0 || num <= 0) return '';
        const pct = Math.min(100, (num / maxVal) * 100);
        return '<div style="width:100%;height:7px;border-radius:9999px;background:var(--surface-4,var(--bg-subtle));overflow:hidden;margin-top:6px;">' +
          '<div style="width:' + pct.toFixed(1) + '%;height:100%;border-radius:9999px;background:' + tone + ';"></div>' +
        '</div>';
      };

      const affAssetsA = readCompareMoney(itemA.latest_affidavit?.declared_assets, pendingLbl, nilLbl);
      const affAssetsB = readCompareMoney(itemB.latest_affidavit?.declared_assets, pendingLbl, nilLbl);
      const maxAssets = Math.max(affAssetsA.num, affAssetsB.num, 0);

      const affLiabA = readCompareMoney(itemA.latest_affidavit?.declared_liabilities, pendingLbl, nilLbl);
      const affLiabB = readCompareMoney(itemB.latest_affidavit?.declared_liabilities, pendingLbl, nilLbl);

      const affIncA = readCompareMoney(itemA.latest_affidavit?.declared_income, pendingLbl, nilLbl);
      const affIncB = readCompareMoney(itemB.latest_affidavit?.declared_income, pendingLbl, nilLbl);

      const formatAffAssets = (aObj, lObj, barTone) =>
        '<strong class="tabular-num">' + escapeHtml(aObj.text) + '</strong>' +
        '<div class="rep-meta tabular-num">' + escapeHtml(dict.liabilities_label || 'Liabilities') + ': ' + escapeHtml(lObj.text) + '</div>' +
        neutralBar(aObj.num, maxAssets, barTone);

      const formatAffEduIncome = (item, incObj) => {
        const aff = item.latest_affidavit;
        if (!aff) return '<span class="rep-meta">' + escapeHtml(pendingLbl) + '</span>';
        return '<strong>' + escapeHtml(aff.education_level || pendingLbl) + '</strong>' +
          '<div class="rep-meta tabular-num">' + escapeHtml(dict.income_label || 'Income') + ': ' + escapeHtml(incObj.text) + '</div>';
      };

      const formatCaseBreakdown = (item) => {
        const cs = item.case_stats || { total: 0, pending: 0, convicted: 0, resolved: 0 };
        if (cs.total === 0) {
          return '<span class="case-stat-pill is-resolved">' + escapeHtml(dict.cases_total_lbl || 'Total') + ': <strong>0</strong></span>';
        }
        return '<div class="cases-summary-bar" style="margin:0 0 8px;">' +
          '<span class="case-stat-pill">' + escapeHtml(dict.cases_total_lbl || 'Total') + ': <strong>' + cs.total + '</strong></span>' +
          (cs.pending ? '<span class="case-stat-pill is-pending">' + escapeHtml(dict.cases_pending_lbl || 'Pending') + ': <strong>' + cs.pending + '</strong></span>' : '') +
          (cs.convicted ? '<span class="case-stat-pill is-convicted">' + escapeHtml(dict.cases_convicted_lbl || 'Convicted') + ': <strong>' + cs.convicted + '</strong></span>' : '') +
          (cs.resolved ? '<span class="case-stat-pill is-resolved">' + escapeHtml(dict.cases_resolved_lbl || 'Resolved') + ': <strong>' + cs.resolved + '</strong></span>' : '') +
        '</div>' +
        renderInsightsStackedBar([
          { label: dict.cases_pending_lbl || 'Pending', value: cs.pending || 0, color: 'var(--status-trial-fg, #EAC373)' },
          { label: dict.cases_convicted_lbl || 'Convicted', value: cs.convicted || 0, color: 'var(--status-convicted-fg, #CFC0E6)' },
          { label: dict.cases_resolved_lbl || 'Resolved', value: cs.resolved || 0, color: 'var(--status-resolved-fg, #84D4C6)' }
        ], { showLegend: false, ariaLabel: 'Legal case status distribution' });
      };

      const formatElectionMetric = (item) => {
        const ct = item.latest_contest;
        if (!ct || !ct.result) return '<span class="rep-meta">' + escapeHtml(dict.no_data_level || pendingLbl) + '</span>';
        const r = ct.result;
        const yr = ct.election?.election_year || '—';
        return '<strong class="tabular-num">' + escapeHtml(String(yr)) + ': ' + escapeHtml(r.vote_share_pct ? r.vote_share_pct + '%' : 'N/A') + '</strong>' +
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
        if (!leg || !leg.detail) return '<span class="rep-meta">' + escapeHtml(pendingLbl) + '</span>';
        const d = leg.detail;
        if (d.attendance_pct !== undefined) {
          return '<strong class="tabular-num">' + d.attendance_pct + '% ' + escapeHtml(dict.attendance_word || 'Attendance') + '</strong>' +
            '<div class="rep-meta">' + (d.questions_raised !== undefined ? (escapeHtml(dict.questions_word || 'Questions') + ': ' + d.questions_raised) : escapeHtml(leg.session || '')) + '</div>';
        }
        if (d.utilized_pct !== undefined) {
          return '<strong class="tabular-num">' + d.utilized_pct + '% ' + escapeHtml(dict.mplads_word || 'MPLADS Utilized') + '</strong>' +
            '<div class="rep-meta">' + escapeHtml(leg.session || '') + '</div>';
        }
        return escapeHtml(leg.session || dict.official_record || 'Official record');
      };

      // Strictly neutral bar tones (--primary & --chart-2) — zero partisan winner coloring
      cont.innerHTML =
        '<div class="compare-headers-grid">' +
          renderColHeader(itemA, (dict.compare_label_a || 'Representative A')) +
          renderColHeader(itemB, (dict.compare_label_b || 'Representative B')) +
        '</div>' +
        '<div class="compare-table-card">' +
          renderMetricRow((dict.assets_label || 'Assets') + ' / ' + (dict.liabilities_label || 'Liabilities'), formatAffAssets(affAssetsA, affLiabA, 'var(--primary, var(--accent))'), formatAffAssets(affAssetsB, affLiabB, 'var(--chart-2, #6DA8C9)')) +
          renderMetricRow((dict.education_label || 'Education') + ' / ' + (dict.income_label || 'Income'), formatAffEduIncome(itemA, affIncA), formatAffEduIncome(itemB, affIncB)) +
          renderMetricRow(dict.cases_title || 'Legal Cases', formatCaseBreakdown(itemA), formatCaseBreakdown(itemB)) +
          renderMetricRow(dict.electoral_history_title || 'Latest Election Result', formatElectionMetric(itemA), formatElectionMetric(itemB)) +
          renderMetricRow(dict.achievements_title || 'Public Work', formatAchievementsMetric(itemA), formatAchievementsMetric(itemB)) +
          renderMetricRow(dict.legislature_title || 'Legislative Activity', formatLegMetric(itemA), formatLegMetric(itemB)) +
        '</div>';
    }
  `;
}
