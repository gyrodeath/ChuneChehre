// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Directory & Multi-Script Search Section (F2)

export function renderDirectorySection() {
  return `
    <!-- Directory & Search Section (F2) -->
    <section id="section-directory" class="section-block" aria-labelledby="dir-title">
      <h2 class="section-heading" id="dir-title" data-i18n="dir_title">જનપ્રતિનિધિ ડિરેક્ટરી અને સર્ચ (Directory & Search)</h2>
      <div class="input-grid">
        <div class="field field-search">
          <label for="search-input" id="lbl-search" data-i18n="search_label">નામ અથવા બેઠક સર્ચ કરો (ગુજરાતી, हिन्दी, English)</label>
          <input type="text" id="search-input" aria-label="Search representative by name or constituency" placeholder="e.g. Bhupendra, પટેલ, Jignesh, હર્ષ, Banaskantha..." oninput="onSearch()">
        </div>
        <div class="field field-filter">
          <label for="filter-level" id="lbl-filter" data-i18n="filter_level_label">સ્તર (Governance Level)</label>
          <select id="filter-level" aria-label="Governance level filter" onchange="onSearch()">
            <option value="" data-i18n="opt_all_levels">બધા સ્તર...</option>
            <option value="chief_minister" data-i18n="opt_cm">મુખ્યમંત્રી (Chief Minister)</option>
            <option value="cabinet_minister" data-i18n="opt_cabinet">મંત્રીમંડળ (Ministers)</option>
            <option value="vidhan_sabha" data-i18n="opt_mla">ધારાસભ્ય (MLA - Vidhan Sabha)</option>
            <option value="lok_sabha" data-i18n="opt_mp_ls">સાંસદ (MP - Lok Sabha)</option>
            <option value="rajya_sabha" data-i18n="opt_mp_rs">રાજ્યસભા સાંસદ (Rajya Sabha)</option>
            <option value="municipal_corp" data-i18n="opt_corp">કોર્પોરેટર / મેયર (Corporators & Mayors)</option>
            <option value="dist_panchayat" data-i18n="opt_dp">જિલ્લા પંચાયત પ્રમુખ (District Panchayat Presidents)</option>
            <option value="municipality" data-i18n="opt_muni">નગરપાલિકા પ્રમુખ (Municipality Presidents)</option>
            <option value="taluka_panchayat" data-i18n="opt_tp">તાલુકા પંચાયત પ્રમુખ (Taluka Panchayat Presidents)</option>
            <option value="gram_panchayat" data-i18n="opt_gp">સરપંચ (Gram Panchayat Sarpanch)</option>
            <option value="former" data-i18n="opt_former">પૂર્વ જનપ્રતિનિધિઓ (Former Office-Holders)</option>
          </select>
        </div>
      </div>
      <div id="dir-summary" class="dir-summary" aria-live="polite"></div>
      <div id="directory-grid" class="grid-2"></div>
      <div id="dir-pagination" class="dir-pagination" style="display:none;">
        <button type="button" class="btn-secondary" id="dir-load-more" onclick="loadMoreDirectory()" data-i18n="load_more_btn">વધુ પ્રતિનિધિઓ જુઓ (Load More)</button>
      </div>
    </section>`;
}
