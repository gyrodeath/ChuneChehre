// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Directory & Multi-Script Search Section (F2) — Unified Politician Finder Panel
// Hybrid M3 Design: Civic Quiet desktop + Editorial Civic Ledger mobile.

import { getSvgIcon } from './icons.js';

const CHIP_CHECK_SVG = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

const QUICK_LEVEL_CHIPS = [
  { value: '', key: 'opt_all_levels', label: 'All Levels' },
  { value: 'chief_minister', key: 'opt_cm', label: 'CM' },
  { value: 'cabinet_minister', key: 'opt_cabinet', label: 'Cabinet' },
  { value: 'vidhan_sabha', key: 'opt_mla', label: 'MLA' },
  { value: 'lok_sabha', key: 'opt_mp_ls', label: 'Lok Sabha' },
  { value: 'rajya_sabha', key: 'opt_mp_rs', label: 'Rajya Sabha' },
  { value: 'municipal_corp', key: 'opt_corp', label: 'Municipal' },
  { value: 'gram_panchayat', key: 'opt_gp', label: 'Gram Panchayat' },
  { value: 'former', key: 'opt_former', label: 'Former' }
];

export function renderDirectorySection() {
  const chipsHtml = QUICK_LEVEL_CHIPS.map((chip, idx) => {
    const isAll = idx === 0;
    return `<button type="button" class="m3-chip dir-level-chip m3-ripple${isAll ? ' is-checked' : ''}" data-level="${chip.value}" aria-pressed="${isAll ? 'true' : 'false'}" onclick="if(typeof selectDirLevelChip==='function'){selectDirLevelChip('${chip.value}');}else{const s=document.getElementById('filter-level');if(s){s.value='${chip.value}';if(typeof onSearch==='function')onSearch();}}"><span class="m3-chip-check">${CHIP_CHECK_SVG}</span><span data-i18n="${chip.key}">${chip.label}</span></button>`;
  }).join('');

  return `
    <!-- Directory & Search Section (F2) -->
    <section id="section-directory" class="section-block ed-directory-section" aria-labelledby="dir-title">
      <div class="ed-folio-row">
        <span class="ed-folio-idx">02 / DIRECTORY</span>
        <span class="ed-folio-meta" data-i18n="sort_neutral_note">A–Z Neutral Order</span>
      </div>
      <div class="section-head-inline">
        <div>
          <h2 class="section-heading" id="dir-title" data-i18n="dir_title">Representative Directory &amp; Search</h2>
          <p class="rep-meta" data-i18n="dir_subtitle">Search across Gujarati, Hindi, and English scripts — sorted alphabetically without bias.</p>
        </div>
      </div>

      <div class="input-grid dir-controls-grid">
        <div class="field field-search m3-field m3-field--with-leading is-filled">
          <div class="m3-field-box">
            <span class="m3-field-leading" aria-hidden="true">${getSvgIcon('search', 18)}</span>
            <input type="text" id="search-input" class="m3-field-control" aria-label="Search representative by name or constituency" placeholder="e.g. Bhupendra, Patel, Jignesh, Harsh, Banaskantha..." oninput="onSearch()">
            <label for="search-input" id="lbl-search" class="m3-field-label is-floating" data-i18n="search_label">Search by Name or Constituency</label>
          </div>
        </div>
        <div class="field field-filter m3-field m3-field--select">
          <div class="m3-field-box">
            <select id="filter-level" class="m3-field-control" aria-label="Governance level filter" style="appearance:none;-webkit-appearance:none;-moz-appearance:none;background-image:none;padding-right:42px;" onchange="if(typeof syncDirLevelChips==='function')syncDirLevelChips(this.value);onSearch();">
              <option value="" data-i18n="opt_all_levels">All Levels...</option>
              <option value="chief_minister" data-i18n="opt_cm">Chief Minister</option>
              <option value="cabinet_minister" data-i18n="opt_cabinet">Council of Ministers</option>
              <option value="vidhan_sabha" data-i18n="opt_mla">MLA (Vidhan Sabha)</option>
              <option value="lok_sabha" data-i18n="opt_mp_ls">MP (Lok Sabha)</option>
              <option value="rajya_sabha" data-i18n="opt_mp_rs">MP (Rajya Sabha)</option>
              <option value="municipal_corp" data-i18n="opt_corp">Corporators &amp; Mayors</option>
              <option value="dist_panchayat" data-i18n="opt_dp">District Panchayat Presidents</option>
              <option value="municipality" data-i18n="opt_muni">Municipality Presidents</option>
              <option value="taluka_panchayat" data-i18n="opt_tp">Taluka Panchayat Presidents</option>
              <option value="gram_panchayat" data-i18n="opt_gp">Gram Panchayat Sarpanch</option>
              <option value="former" data-i18n="opt_former">Former Office-Holders</option>
            </select>
            <label for="filter-level" id="lbl-filter" class="m3-field-label is-floating" data-i18n="filter_level_label">Governance Level</label>
            <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
          </div>
        </div>
      </div>

      <div class="m3-chip-row dir-level-chips" role="group" aria-label="Quick governance tier filter">
        ${chipsHtml}
      </div>

      <div id="dir-summary" class="dir-summary m3-tabular" aria-live="polite"></div>
      <div id="directory-grid" class="grid-2"></div>
      <div id="dir-pagination" class="dir-pagination" style="display:none;">
        <button type="button" class="btn-secondary m3-btn m3-btn--tonal m3-ripple" id="dir-load-more" onclick="loadMoreDirectory()" data-i18n="load_more_btn">Load More Representatives</button>
      </div>
    </section>`;
}
