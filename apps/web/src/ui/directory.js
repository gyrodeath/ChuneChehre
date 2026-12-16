// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Directory & Multi-Script Search Section (F2)

export function renderDirectorySection() {
  return `
    <!-- Directory & Search Section (F2) -->
    <section id="section-directory" class="section-block" aria-labelledby="dir-title">
      <div class="section-head-inline">
        <div>
          <h2 class="section-heading" id="dir-title" data-i18n="dir_title">Representative Directory &amp; Search</h2>
          <p class="rep-meta" data-i18n="dir_subtitle">Search across Gujarati, Hindi, and English scripts — sorted alphabetically without bias.</p>
        </div>
      </div>
      <div class="input-grid">
        <div class="field field-search">
          <label for="search-input" id="lbl-search" data-i18n="search_label">Search by Name or Constituency</label>
          <input type="text" id="search-input" aria-label="Search representative by name or constituency" placeholder="e.g. Bhupendra, Patel, Jignesh, Harsh, Banaskantha..." oninput="onSearch()">
        </div>
        <div class="field field-filter">
          <label for="filter-level" id="lbl-filter" data-i18n="filter_level_label">Governance Level</label>
          <select id="filter-level" aria-label="Governance level filter" onchange="onSearch()">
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
        </div>
      </div>
      <div id="dir-summary" class="dir-summary" aria-live="polite"></div>
      <div id="directory-grid" class="grid-2"></div>
      <div id="dir-pagination" class="dir-pagination" style="display:none;">
        <button type="button" class="btn-secondary" id="dir-load-more" onclick="loadMoreDirectory()" data-i18n="load_more_btn">Load More Representatives</button>
      </div>
    </section>`;
}
