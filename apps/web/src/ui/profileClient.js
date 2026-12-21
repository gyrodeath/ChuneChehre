// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Politician Profile Side Sheet Dossier, Sticky Tabs, Equal-Weight Cases/Achievements,
// 9-Stage Legal Taxonomy Stepper, Source Popovers, Electoral Bars & Legislature Metrics
// Hybrid M3 Design: Solid opaque side sheet, zero clipping at 980px/390px, Full Details Page link.

export function getProfileClientScript() {
  return `
    let activeCorrectionTarget = { table: 'person', id: 'general-feedback' };
    let lastFocusedBeforeModal = null;
    let activeProfileCases = [];
    let activeCasesFilter = 'all';
    let activeCasesQuery = '';

    const VIEW_ALL_CASES_I18N = {
      en: 'View Entire List',
      gu: 'સંપૂર્ણ યાદી જુઓ',
      hi: 'पूरी सूची देखें'
    };

    const FULL_PAGE_I18N = {
      en: 'Open Full Details Page',
      gu: 'સંપૂર્ણ વિગત પેજ ખોલો',
      hi: 'पूरा विवरण पेज खोलें'
    };

    const LEGAL_STAGES_9 = [
      { key: 'allegation', cat: 'process', tip: 'Unverified allegation prior to formal registration.' },
      { key: 'fir', cat: 'process', tip: 'First Information Report registered; investigation stage.' },
      { key: 'chargesheet', cat: 'trial', tip: 'Police chargesheet filed before court.' },
      { key: 'trial', cat: 'trial', tip: 'Matter under active trial; innocence presumed.' },
      { key: 'convicted', cat: 'convicted', tip: 'Court finding of guilt; check appellate orders.' },
      { key: 'acquitted', cat: 'resolved', tip: 'Cleared of charges after trial (resolved).' },
      { key: 'discharged', cat: 'resolved', tip: 'Released prior to full trial (resolved).' },
      { key: 'quashed', cat: 'resolved', tip: 'Proceedings set aside by higher court (resolved).' },
      { key: 'closed', cat: 'resolved', tip: 'Closure accepted / disposed without conviction (resolved).' }
    ];

    function syncDirLevelChips(val) {
      const target = String(val || '');
      document.querySelectorAll('.dir-level-chip').forEach(btn => {
        const active = (btn.getAttribute('data-level') || '') === target;
        btn.classList.toggle('is-checked', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    function selectDirLevelChip(level) {
      const val = String(level || '');
      const sel = document.getElementById('filter-level');
      if (sel) sel.value = val;
      syncDirLevelChips(val);
      if (typeof onSearch === 'function') onSearch();
    }

    function openTargetCorrection(table, id) {
      activeCorrectionTarget = { table: table || 'person', id: id || 'general-feedback' };
      openCorrectionModal();
    }

    function toggleProfileModalCompare(personId, btn) {
      if (typeof toggleCompareCandidate === 'function') {
        toggleCompareCandidate(personId);
      }
      if (!btn) return;
      const dict = (typeof I18N !== 'undefined' && I18N[currentLang]) || {};
      const added = typeof compareQueue !== 'undefined' && compareQueue.includes(personId);
      btn.classList.toggle('is-added', added);
      btn.setAttribute('aria-pressed', added ? 'true' : 'false');
      const sp = btn.querySelector('span');
      if (sp) {
        sp.textContent = added ? ('✓ ' + (dict.compared_added || 'Added')) : ('+ ' + (dict.compare_short || 'Compare'));
      }
    }

    function escapeHtml(str) {
      if (str === null || str === undefined) return '';
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function getLegalStatusMeta(status) {
      const s = String(status || '').toLowerCase();
      let idx = 0;
      for (let i = 0; i < LEGAL_STAGES_9.length; i++) {
        if (LEGAL_STAGES_9[i].key === s) { idx = i; break; }
      }
      if (['acquitted', 'discharged', 'quashed', 'closed'].includes(s)) {
        return { cls: 'legal-chip-resolved', icon: 'shieldCheck', stageIdx: idx, category: 'resolved' };
      }
      if (s === 'convicted') {
        return { cls: 'legal-chip-convicted', icon: 'gavel', stageIdx: idx, category: 'convicted' };
      }
      if (s === 'chargesheet' || s === 'trial') {
        return { cls: 'legal-chip-trial', icon: 'scales', stageIdx: idx, category: 'trial' };
      }
      return { cls: 'legal-chip-process', icon: 'info', stageIdx: s === 'fir' ? 1 : 0, category: 'process' };
    }

    function renderLegalTaxonomyBar(currentStatus, dict) {
      const meta = getLegalStatusMeta(currentStatus);
      const isTerminal = meta.stageIdx >= 4;
      const labels = {
        allegation: dict.tax_allegation || 'Allegation',
        fir: dict.tax_fir || 'FIR',
        chargesheet: dict.tax_chargesheet || 'Chargesheet',
        trial: dict.tax_trial || 'Trial',
        convicted: dict.convicted_label || 'Convicted',
        acquitted: 'Acquitted',
        discharged: 'Discharged',
        quashed: 'Quashed',
        closed: 'Closed'
      };
      let html = '<div class="legal-stepper" role="list" aria-label="9-stage legal status progression">';
      LEGAL_STAGES_9.forEach((st, idx) => {
        const isCurrent = idx === meta.stageIdx;
        const isDone = (!isTerminal && idx < meta.stageIdx) || (isTerminal && idx < 4);
        const cls = isCurrent
          ? ('step is-current cat-' + st.cat)
          : (isDone ? 'step is-done' : 'step');
        html += '<span class="' + cls + '" role="listitem"' + (isCurrent ? ' aria-current="step"' : '') + ' data-tooltip="' + escapeHtml(st.tip) + '">' + escapeHtml(labels[st.key] || st.key) + '</span>';
      });
      html += '</div>';
      return html;
    }

    function renderSourcePopover(src, overrideUrl, dict) {
      const sName = (src && (src.name || src.title)) || (dict.official_record || 'Official Record');
      const sUrl = overrideUrl || (src && src.url) || '#';
      const sDate = (src && src.retrieval_date) || '2026-11-20';
      const sConf = (src && src.confidence_tag) || (dict.official_record || 'Official Record');
      const dateSegment = sDate ? (' · ' + escapeHtml(dict.last_verified_lbl || 'Verified') + ': ' + escapeHtml(sDate)) : '';
      return '<div class="source-pop-wrap">' +
        '<button type="button" class="btn-source-pop m3-ripple" aria-expanded="false" onclick="toggleSourcePopover(this)">' +
          svgIcon('shieldCheck', 14) +
          '<span>' + escapeHtml(sConf) + dateSegment + '</span>' +
          svgIcon('chevronDown', 13) +
        '</button>' +
        '<div class="source-popover" role="region" hidden>' +
          '<div class="pop-title">' + escapeHtml(sName) + '</div>' +
          (sDate ? '<div class="pop-meta">' + escapeHtml(dict.last_verified_lbl || 'Last verified') + ': <strong>' + escapeHtml(sDate) + '</strong> · ' + escapeHtml(sConf) + '</div>' : '') +
          (sUrl && sUrl !== '#'
            ? '<a class="pop-link" href="' + escapeHtml(sUrl) + '" target="_blank" rel="noopener noreferrer">' + svgIcon('externalLink', 14) + ' <span>' + escapeHtml(dict.open_source_link || 'Open primary source') + '</span></a>'
            : '') +
        '</div>' +
      '</div>';
    }

    function toggleSourcePopover(btn) {
      const pop = btn.nextElementSibling;
      if (!pop) return;
      const isOpen = !pop.hasAttribute('hidden');
      document.querySelectorAll('.source-popover:not([hidden])').forEach(p => {
        p.setAttribute('hidden', '');
        if (p.previousElementSibling) p.previousElementSibling.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        pop.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
        pop.style.left = '0';
        pop.style.right = 'auto';
        const rect = pop.getBoundingClientRect();
        if (rect.right > window.innerWidth - 12) {
          pop.style.left = 'auto';
          pop.style.right = '0';
        }
      }
    }

    function animateMetersAndCounts(container) {
      if (!container) return;
      const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      container.querySelectorAll('.bar-fill[data-width]').forEach(el => {
        if (el.dataset.animated) return;
        el.dataset.animated = '1';
        const target = el.getAttribute('data-width') || '0%';
        if (reduceMotion) {
          el.style.width = target;
        } else {
          el.style.width = '0%';
          requestAnimationFrame(() => {
            el.style.width = target;
          });
        }
      });
      container.querySelectorAll('[data-count]').forEach(el => {
        if (el.dataset.animated) return;
        el.dataset.animated = '1';
        const target = parseFloat(el.getAttribute('data-count') || '0');
        const suffix = el.getAttribute('data-suffix') || '';
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        if (reduceMotion || isNaN(target) || target === 0) {
          el.textContent = (decimals ? target.toFixed(decimals) : Math.round(target).toLocaleString('en-IN')) + suffix;
          return;
        }
        const start = performance.now();
        const dur = 540;
        function tick(now) {
          const t = Math.min((now - start) / dur, 1);
          const eased = 1 - Math.pow(1 - t, 3);
          const val = target * eased;
          el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val).toLocaleString('en-IN')) + suffix;
          if (t < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
      });
    }

    function renderSingleCaseCard(c, dict) {
      const meta = getLegalStatusMeta(c.current_status);
      const stLower = String(c.current_status || '').toLowerCase();
      const isRes = ['acquitted', 'discharged', 'quashed', 'closed'].includes(stLower);
      const statusLabel = isRes
        ? dict.acquitted_closed
        : (stLower === 'convicted' ? (dict.convicted_label || 'Convicted') : dict.pending_trial);
      return '<div class="sub-card">' +
        '<div class="sub-card-head">' +
          '<strong class="tabular-num">' + escapeHtml(dict.court_ref) + escapeHtml(c.case_ref) + '</strong>' +
          '<span class="legal-chip ' + meta.cls + '">' + svgIcon(meta.icon, 14) + ' <span>' + escapeHtml(statusLabel) + ' (' + escapeHtml(c.current_status) + ')</span></span>' +
        '</div>' +
        renderLegalTaxonomyBar(c.current_status, dict) +
        '<p style="font-size:0.875rem; margin:8px 0; color:var(--text-secondary);">' + escapeHtml(c.offence_description) + '</p>' +
        '<div class="rep-meta">' + escapeHtml(dict.court_label) + escapeHtml(c.court) + ' · ' + escapeHtml(dict.court_review) + '</div>' +
        '<div style="margin-top:8px;">' + renderSourcePopover(c.source, c.source_url || null, dict) + '</div>' +
      '</div>';
    }

    function getCaseCategory(c) {
      const st = String(c.current_status || '').toLowerCase();
      if (['acquitted', 'discharged', 'quashed', 'closed'].includes(st)) return 'resolved';
      if (st === 'convicted') return 'convicted';
      return 'pending';
    }

    function renderAllCasesLedger() {
      const listEl = document.getElementById('all-cases-ledger-list');
      if (!listEl) return;
      const dict = I18N[currentLang];
      const q = activeCasesQuery.trim().toLowerCase();
      const filtered = activeProfileCases.filter(c => {
        if (activeCasesFilter !== 'all' && getCaseCategory(c) !== activeCasesFilter) return false;
        if (q) {
          const hay = (String(c.case_ref || '') + ' ' + String(c.court || '') + ' ' + String(c.offence_description || '') + ' ' + String(c.current_status || '')).toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      });
      const countBadge = document.getElementById('cases-ledger-match-count');
      if (countBadge) {
        countBadge.textContent = filtered.length + ' / ' + activeProfileCases.length;
      }
      if (!filtered.length) {
        listEl.innerHTML = '<div class="empty-state">' + escapeHtml(dict.no_results_found || 'No matching cases.') + '</div>';
        return;
      }
      let html = '';
      filtered.forEach(c => { html += renderSingleCaseCard(c, dict); });
      listEl.innerHTML = html;
    }

    function setCasesFilter(filterType) {
      activeCasesFilter = filterType || 'all';
      const modal = document.getElementById('modal-profile');
      if (modal) {
        modal.querySelectorAll('.cases-filter-chip').forEach(btn => {
          const isAct = btn.getAttribute('data-cfilter') === activeCasesFilter;
          btn.classList.toggle('active', isAct);
          btn.classList.toggle('is-checked', isAct);
          btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        });
      }
      renderAllCasesLedger();
    }

    function onCasesSearchInput(val) {
      activeCasesQuery = val || '';
      renderAllCasesLedger();
    }

    function openAllCasesView() {
      activeCasesFilter = 'all';
      activeCasesQuery = '';
      const searchEl = document.getElementById('cases-ledger-search');
      if (searchEl) searchEl.value = '';
      const modal = document.getElementById('modal-profile');
      if (modal) {
        modal.querySelectorAll('.cases-filter-chip').forEach(btn => {
          const isAct = btn.getAttribute('data-cfilter') === 'all';
          btn.classList.toggle('active', isAct);
          btn.classList.toggle('is-checked', isAct);
          btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
        });
      }
      switchProfileTab('all-cases');
      renderAllCasesLedger();
      const body = modal ? modal.querySelector('.dialog-body') : null;
      if (body) body.scrollTop = 0;
    }

    function switchProfileTab(tabName) {
      const modal = document.getElementById('modal-profile');
      if (!modal) return;
      const highlightTab = tabName === 'all-cases' ? 'record' : tabName;
      modal.querySelectorAll('.profile-tab-btn').forEach(btn => {
        const active = btn.getAttribute('data-ptab') === highlightTab;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      modal.querySelectorAll('.profile-panel').forEach(panel => {
        const active = panel.getAttribute('data-ppanel') === tabName;
        panel.style.display = active ? 'block' : 'none';
        if (active) animateMetersAndCounts(panel);
      });
    }

    function handleProfileKeydown(ev) {
      if (ev.key === 'Escape') {
        const modal = document.getElementById('modal-profile');
        if (modal) {
          ev.preventDefault();
          closeProfileModal();
        }
      }
    }

    function closeProfileModal() {
      document.removeEventListener('keydown', handleProfileKeydown);
      const modal = document.getElementById('modal-profile');
      if (modal) modal.remove();
      if (window.history && window.history.replaceState) {
        const u = new URL(window.location.href);
        if (u.searchParams.has('politician')) {
          u.searchParams.delete('politician');
          window.history.replaceState(null, '', u.pathname + (u.searchParams.toString() ? '?' + u.searchParams.toString() : '') + u.hash);
        }
      }
      if (lastFocusedBeforeModal && lastFocusedBeforeModal.focus) {
        lastFocusedBeforeModal.focus();
      }
      lastFocusedBeforeModal = null;
    }

    async function viewProfile(id) {
      lastFocusedBeforeModal = document.activeElement;
      const existing = document.getElementById('modal-profile');
      if (existing) existing.remove();
      document.removeEventListener('keydown', handleProfileKeydown);

      if (window.history && window.history.replaceState && id) {
        const u = new URL(window.location.href);
        u.searchParams.set('politician', id);
        window.history.replaceState(null, '', u.pathname + '?' + u.searchParams.toString() + u.hash);
      }

      const dict = I18N[currentLang];
      const modal = document.createElement('div');
      modal.id = 'modal-profile';
      modal.className = 'dialog-backdrop is-drawer-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'profile-dialog-title');
      modal.onclick = (e) => { if (e.target === modal) closeProfileModal(); };

      const sheetShellStyle = 'background:var(--surface-3,var(--bg-surface));opacity:1;width:min(760px,100vw);max-width:100vw;box-sizing:border-box;';
      modal.innerHTML = '<div class="dialog-sheet profile-sheet" style="' + sheetShellStyle + '">' +
        '<div class="dialog-header" style="min-width:0;flex-wrap:wrap;">' +
          '<h2 id="profile-dialog-title" style="min-width:0;">' + escapeHtml(dict.loading_profile || 'Loading profile...') + '</h2>' +
          '<button type="button" class="icon-close-btn" onclick="closeProfileModal()" aria-label="' + escapeHtml(dict.close_btn) + '">' + svgIcon('xMark', 18) + '</button>' +
        '</div>' +
        '<div class="m3-progress-linear" role="status" aria-label="Loading profile"><div class="m3-progress-linear-bar"></div></div>' +
        '<div class="dialog-body"><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card" style="margin-top:12px;"></div></div>' +
      '</div>';
      document.body.appendChild(modal);
      document.addEventListener('keydown', handleProfileKeydown);

      let res;
      let data;
      try {
        res = await fetch('/api/v1/politicians/' + encodeURIComponent(id));
        if (!res.ok) {
          const bar = modal.querySelector('.m3-progress-linear');
          if (bar) bar.remove();
          modal.querySelector('.dialog-body').innerHTML = '<div class="empty-state" role="alert">' + escapeHtml(dict.no_results_found || 'Profile not found') + '</div>';
          return;
        }
        data = await res.json();
      } catch (err) {
        const bar = modal.querySelector('.m3-progress-linear');
        if (bar) bar.remove();
        modal.querySelector('.dialog-body').innerHTML = '<div class="empty-state" role="alert" style="color:var(--error-text);">' +
          escapeHtml((dict.net_err || 'Network error:') + ' ' + err.message) +
          ' <div style="margin-top:8px;"><button type="button" class="btn-secondary m3-btn m3-btn--outlined" onclick="viewProfile(\\'' + escapeHtml(id) + '\\')">' + escapeHtml(dict.retry_btn || 'Retry') + '</button></div></div>';
        return;
      }
      const p = data.person;
      const primaryName = (() => {
        const langKey = currentLang === 'en' ? 'canonical_name_en' : (currentLang === 'hi' ? 'canonical_name_hi' : 'canonical_name_gu');
        const name = p[langKey] || p.canonical_name_en || '';
        const placeholder = /^representative\\s+ac-\\d+(\\s*\\(.*\\))?$/i;
        if (placeholder.test(name.trim())) {
          if (p.constituency) {
            return p.constituency['name_' + currentLang] || p.constituency.name_gu || p.constituency.name_en;
          }
          return dict.statewide;
        }
        return name;
      })();
      const getDisplayName = (lang) => {
        const key = lang === 'en' ? 'canonical_name_en' : (lang === 'hi' ? 'canonical_name_hi' : 'canonical_name_gu');
        const name = p[key] || p.canonical_name_en || '';
        const placeholder = /^representative\\s+ac-\\d+(\\s*\\(.*\\))?$/i;
        if (placeholder.test(name.trim()) && p.constituency) {
          const consKey = 'name_' + lang;
          return p.constituency[consKey] || p.constituency.name_gu || p.constituency.name_en;
        }
        return name;
      };
      const allScripts = escapeHtml(getDisplayName('gu')) + ' · ' + escapeHtml(getDisplayName('hi')) + ' · ' + escapeHtml(getDisplayName('en'));
      const officeStr = formatOfficeName(p.currentOffice);
      const partyStr = formatPartyName(p.party);
      const constName = (() => {
        if (!p.constituency) return dict.statewide;
        const langKey = 'name_' + currentLang;
        const rawName = p.constituency[langKey] || p.constituency.name_gu || p.constituency.name_en;
        const placeholder = /^representative\\s+ac-\\d+(\\s*\\(.*\\))?$/i;
        if (rawName && placeholder.test(rawName.trim())) {
          return p.constituency.constituency_name || rawName;
        }
        return rawName || dict.statewide;
      })();

      // 1. Overview & Offices Panel
      let officesHtml = '';
      if (p.offices && p.offices.length) {
        officesHtml = '<div class="stack-sm">';
        p.offices.forEach(o => {
          const oTitle = formatOfficeName(o);
          const dates = (o.term_start || '—') + ' — ' + (o.term_end || (dict.present_label || 'Present'));
          officesHtml += '<div class="sub-card">' +
            '<div class="sub-card-head"><strong>' + escapeHtml(oTitle) + '</strong><span class="tier-badge ' + (o.is_current ? 'badge-verified' : 'badge-pending') + '">' + escapeHtml(dates) + '</span></div>' +
            (o.portfolio ? '<p class="rep-meta" style="margin-top:4px;">' + escapeHtml(o.portfolio) + '</p>' : '') +
          '</div>';
        });
        officesHtml += '</div>';
      } else {
        officesHtml = '<p class="rep-meta">' + escapeHtml(dict.no_data_level) + '</p>';
      }

      // 2. Affidavits Panel
      let affHtml = '';
      if (data.affidavits && data.affidavits.length) {
        affHtml = '<div class="stack-md">';
        data.affidavits.forEach(aff => {
          const inc = (aff.declared_income && aff.declared_income.self_inr !== undefined && aff.declared_income.self_inr !== null)
            ? ('FY ' + (aff.declared_income.financial_year || '') + ': ₹' + ((aff.declared_income.self_inr || 0).toLocaleString('en-IN')))
            : dict.badge_pending;
          const assetsStr = aff.declared_assets?.formatted_total || aff.declared_assets?.['label_' + currentLang] || aff.declared_assets?.label_en || dict.badge_pending;
          const liabStr = aff.declared_liabilities?.formatted_total || (aff.declared_liabilities?.total_inr === 0 ? dict.nil_text : dict.badge_pending);
          affHtml += '<div class="sub-card">' +
            '<div class="sub-card-head"><strong>Form 26 Affidavit' + (aff.filed_date ? ' (' + escapeHtml(aff.filed_date) + ')' : '') + '</strong>' +
            (aff.affidavit_url ? '<a href="' + escapeHtml(aff.affidavit_url) + '" target="_blank" rel="noopener noreferrer" class="btn-link-action" style="padding:0 6px;">' + svgIcon('fileText', 15) + ' <span>PDF</span> ' + svgIcon('externalLink', 13) + '</a>' : '') +
            '</div>' +
            '<div class="stat-grid-3" style="min-width:0;">' +
              '<div class="stat-tile"><span class="stat-lbl">' + escapeHtml(dict.assets_label) + '</span><div class="stat-val tabular-num">' + escapeHtml(assetsStr) + '</div></div>' +
              '<div class="stat-tile"><span class="stat-lbl">' + escapeHtml(dict.liabilities_label) + '</span><div class="stat-val tabular-num">' + escapeHtml(liabStr) + '</div></div>' +
              '<div class="stat-tile"><span class="stat-lbl">' + escapeHtml(dict.education_label) + '</span><div class="stat-val" style="font-size:0.875rem;">' + escapeHtml(aff.education_level || dict.badge_pending) + '</div></div>' +
            '</div>' +
            '<div class="rep-meta" style="margin-top:8px;">' + escapeHtml(dict.income_label || 'Declared Income') + ': <span class="tabular-num">' + escapeHtml(inc) + '</span>' + (aff.education_detail ? ' · ' + escapeHtml(aff.education_detail) : '') + '</div>' +
            '<div style="margin-top:8px;">' + renderSourcePopover(aff.source, aff.affidavit_url, dict) + '</div>' +
          '</div>';
        });
        affHtml += '</div>';
      } else {
        affHtml = '<div class="empty-state">' + escapeHtml(dict.badge_pending) + '</div>';
      }

      // 3. Cases & Achievements Equal-Weight Panels (Overflow-Safe Summary + Full Ledger View)
      const allCasesList = Array.isArray(data.cases) ? data.cases : [];
      activeProfileCases = allCasesList;
      activeCasesFilter = 'all';
      activeCasesQuery = '';

      let resCasesCount = 0;
      let convCasesCount = 0;
      let pendCasesCount = 0;
      allCasesList.forEach(c => {
        const cat = getCaseCategory(c);
        if (cat === 'resolved') resCasesCount++;
        else if (cat === 'convicted') convCasesCount++;
        else pendCasesCount++;
      });

      const viewAllLabel = dict.view_all_cases_btn || VIEW_ALL_CASES_I18N[currentLang] || 'View Entire List';
      const fullPageLabel = dict.full_details_page || FULL_PAGE_I18N[currentLang] || 'Open Full Details Page';

      let casesHtml = '';
      if (allCasesList.length) {
        let statsHtml = '<div class="cases-summary-bar">' +
          '<span class="case-stat-pill tabular-num">' + escapeHtml(dict.cases_total_lbl || 'Total') + ': <strong>' + allCasesList.length + '</strong></span>' +
          (pendCasesCount ? '<span class="case-stat-pill is-pending tabular-num">' + escapeHtml(dict.cases_pending_lbl || 'Pending') + ': <strong>' + pendCasesCount + '</strong></span>' : '') +
          (convCasesCount ? '<span class="case-stat-pill is-convicted tabular-num">' + escapeHtml(dict.cases_convicted_lbl || 'Convicted') + ': <strong>' + convCasesCount + '</strong></span>' : '') +
          (resCasesCount ? '<span class="case-stat-pill is-resolved tabular-num">' + escapeHtml(dict.cases_resolved_lbl || 'Resolved') + ': <strong>' + resCasesCount + '</strong></span>' : '') +
          (allCasesList.length > 2 ? '<button type="button" class="btn-view-all-inline m3-ripple" onclick="openAllCasesView()"><span>' + escapeHtml(viewAllLabel) + ' (' + allCasesList.length + ')</span> ' + svgIcon('arrowRight', 14) + '</button>' : '') +
        '</div>';

        const previewSlice = allCasesList.slice(0, 2);
        let previewHtml = '<div class="cases-preview-wrap">';
        previewSlice.forEach(c => {
          previewHtml += renderSingleCaseCard(c, dict);
        });
        previewHtml += '</div>';

        let viewAllHtml = '';
        if (allCasesList.length > 2) {
          viewAllHtml = '<div class="cases-preview-footer">' +
            '<p class="rep-meta" style="margin:0;">' + escapeHtml(dict.showing_preview_note || 'Showing the first 2 records inline. Open the entire list to view all records without overflow.') + '</p>' +
            '<button type="button" class="btn-view-all-cases m3-btn m3-btn--tonal m3-ripple" id="btn-view-entire-cases" onclick="openAllCasesView()">' +
              svgIcon('scales', 16) +
              '<span>' + escapeHtml(viewAllLabel) + ' (' + allCasesList.length + ')</span>' +
              svgIcon('arrowRight', 15) +
            '</button>' +
          '</div>';
        }
        casesHtml = statsHtml + previewHtml + viewAllHtml;
      } else {
        const firstAff = (data.affidavits && data.affidavits[0]) || null;
        const zeroSourceHtml = firstAff
          ? '<div style="margin-top:8px;">' + renderSourcePopover(firstAff.source, firstAff.adr_url || firstAff.affidavit_url || null, dict) + '</div>'
          : '';
        casesHtml = '<div class="sub-card">' +
          '<div class="sub-card-head"><strong>' + escapeHtml(dict.cases_total_lbl || 'Total') + ': 0</strong>' +
          '<span class="tier-badge badge-verified">' + svgIcon('shieldCheck', 14) + ' <span>' + escapeHtml(dict.official_record) + '</span></span></div>' +
          '<p class="rep-meta" style="margin-top:6px;">' + escapeHtml(firstAff ? (dict.zero_cases_verified_note || dict.no_cases_declared) : dict.no_cases_declared) + '</p>' +
          zeroSourceHtml +
        '</div>';
      }

      let allCasesPanelHtml = '';
      if (allCasesList.length) {
        allCasesPanelHtml =
          '<div class="cases-ledger-header" style="flex-wrap:wrap;gap:10px;">' +
            '<button type="button" class="btn-secondary m3-btn m3-btn--text m3-ripple" style="font-size:0.84rem;" onclick="switchProfileTab(\\'record\\')">' + svgIcon('arrowLeft', 15) + ' <span>' + escapeHtml(dict.back_to_summary || 'Back to Cases & Work') + '</span></button>' +
            '<div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">' +
              '<h3 style="margin:0;font-size:1rem;">' + escapeHtml(dict.cases_title) + '</h3>' +
              '<span class="case-stat-pill tabular-num" id="cases-ledger-match-count">' + allCasesList.length + ' / ' + allCasesList.length + '</span>' +
            '</div>' +
          '</div>' +
          '<div class="cases-ledger-toolbar">' +
            '<div class="cases-filter-row m3-chip-row" role="group" aria-label="Filter cases by status">' +
              '<button type="button" class="cases-filter-chip m3-chip active is-checked" aria-pressed="true" data-cfilter="all" onclick="setCasesFilter(\\'all\\')">' + escapeHtml(dict.filter_all_cases || 'All') + ' (' + allCasesList.length + ')</button>' +
              (pendCasesCount ? '<button type="button" class="cases-filter-chip m3-chip" aria-pressed="false" data-cfilter="pending" onclick="setCasesFilter(\\'pending\\')">' + escapeHtml(dict.cases_pending_lbl || 'Pending / Trial') + ' (' + pendCasesCount + ')</button>' : '') +
              (convCasesCount ? '<button type="button" class="cases-filter-chip m3-chip" aria-pressed="false" data-cfilter="convicted" onclick="setCasesFilter(\\'convicted\\')">' + escapeHtml(dict.cases_convicted_lbl || 'Convicted (Appeal)') + ' (' + convCasesCount + ')</button>' : '') +
              (resCasesCount ? '<button type="button" class="cases-filter-chip m3-chip" aria-pressed="false" data-cfilter="resolved" onclick="setCasesFilter(\\'resolved\\')">' + escapeHtml(dict.cases_resolved_lbl || 'Resolved / Acquitted') + ' (' + resCasesCount + ')</button>' : '') +
            '</div>' +
            '<div class="m3-field m3-field--with-leading is-filled">' +
              '<div class="m3-field-box">' +
                '<span class="m3-field-leading" aria-hidden="true">' + svgIcon('search', 16) + '</span>' +
                '<input type="search" id="cases-ledger-search" class="cases-search-input m3-field-control" placeholder="' + escapeHtml(dict.filter_cases_placeholder || 'Filter by case ref, court, or IPC section...') + '" oninput="onCasesSearchInput(this.value)" aria-label="Filter legal cases">' +
                '<label for="cases-ledger-search" class="m3-field-label is-floating">' + escapeHtml(dict.filter_cases_label || 'Filter cases') + '</label>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<div id="all-cases-ledger-list" class="cases-ledger-scroll"></div>';
      }

      let achHtml = '';
      if (data.achievements && data.achievements.length) {
        data.achievements.forEach(a => {
          const aTitle = currentLang === 'en' ? a.title_en : (currentLang === 'hi' ? (a.title_hi || a.title_gu) : a.title_gu);
          const aDesc = currentLang === 'en' ? (a.description_en || a.description_gu) : (currentLang === 'hi' ? (a.description_hi || a.description_gu) : a.description_gu);
          achHtml += '<div class="sub-card">' +
            '<div class="sub-card-head">' +
              '<strong>' + escapeHtml(aTitle) + '</strong>' +
              '<span class="tier-badge badge-verified">' + svgIcon('award', 14) + ' <span>' + escapeHtml(a.confidence_tag || dict.official_record) + '</span></span>' +
            '</div>' +
            '<p style="font-size:0.875rem; margin:8px 0; color:var(--text-secondary);">' + escapeHtml(aDesc) + '</p>' +
            (a.date_from ? '<div class="rep-meta tabular-num">' + escapeHtml(a.date_from) + ' — ' + escapeHtml(a.date_to || '') + '</div>' : '') +
            '<div style="margin-top:8px;">' + renderSourcePopover(a.source, null, dict) + '</div>' +
          '</div>';
        });
      } else {
        achHtml = '<div class="sub-card"><p class="rep-meta">' + escapeHtml(dict.no_achievements) + '</p></div>';
      }

      // 4. Electoral Contests Panel (Bar Charts + Ledger Table)
      let contestsHtml = '';
      if (data.contests && data.contests.length) {
        let barsHtml = '<div class="chart-card"><div class="chart-title">' + svgIcon('barChart', 16) + ' <span>' + escapeHtml(dict.vote_share_chart_title || 'Vote Share & Turnout Performance') + '</span></div>';
        let rowsHtml = '';
        data.contests.forEach(ct => {
          const el = ct.election || {};
          const r = ct.result || {};
          const cname = ct.constituency ? (ct.constituency['name_' + currentLang] || ct.constituency.name_en) : '—';
          const elTitle = el['title_' + currentLang] || el.title_en || ((el.election_type || 'Election') + ' ' + (el.election_year || ''));
          const pct = parseFloat(r.vote_share_pct || 0);
          const votesNum = r.votes_received || 0;
          const partyAbbr = ct.party ? ct.party.abbreviation : dict.independent;
          const isWin = r.is_winner || r.rank === 1;

          if (pct > 0) {
            barsHtml += '<div class="bar-row">' +
              '<div class="bar-meta"><span>' + escapeHtml(elTitle) + ' (' + escapeHtml(cname) + ')</span><strong class="tabular-num"><span data-count="' + pct + '" data-decimals="1" data-suffix="%">' + pct + '%</span></strong></div>' +
              '<div class="bar-track" role="img" aria-label="' + escapeHtml(elTitle) + ': ' + pct + '%"><div class="bar-fill" data-width="' + Math.min(100, Math.max(pct, 2)) + '%"></div></div>' +
            '</div>';
          } else {
            barsHtml += '<div class="bar-row"><div class="bar-meta"><span>' + escapeHtml(elTitle) + ' (' + escapeHtml(cname) + ')</span><span class="rep-meta">' + escapeHtml(dict.badge_pending || 'Data not yet available') + '</span></div></div>';
          }

          rowsHtml += '<tr class="' + (isWin ? 'winner-row' : '') + '">' +
            '<td class="tabular-num">' + escapeHtml(el.election_year || '—') + '</td>' +
            '<td>' + escapeHtml(cname) + '</td>' +
            '<td>' + escapeHtml(partyAbbr) + '</td>' +
            '<td class="num tabular-num"><span data-count="' + votesNum + '">' + (votesNum ? votesNum.toLocaleString('en-IN') : dict.badge_pending) + '</span></td>' +
            '<td class="num tabular-num">' + (pct ? pct + '%' : dict.badge_pending) + '</td>' +
            '<td class="num tabular-num">' + (r.rank || '—') + (r.margin ? ' (+' + r.margin.toLocaleString('en-IN') + ')' : '') + '</td>' +
          '</tr>';
        });
        barsHtml += '</div>';
        contestsHtml = barsHtml +
          '<div class="table-scroll-wrap"><table class="results-table ed-ledger-table"><caption class="sr-only">' + escapeHtml(dict.electoral_history_title || 'Electoral Performance') + '</caption><thead><tr><th scope="col">Year</th><th scope="col">Seat</th><th scope="col">Party</th><th scope="col" class="num">Votes</th><th scope="col" class="num">Vote %</th><th scope="col" class="num">Rank / Margin</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';
      } else {
        contestsHtml = '<div class="empty-state">' + escapeHtml(dict.no_data_level) + '</div>';
      }

      // 5. Legislature & MPLADS Panel
      let legHtml = '';
      if (data.legislativeActivities && data.legislativeActivities.length) {
        legHtml = '<div class="stack-md">';
        data.legislativeActivities.forEach(l => {
          const d = l.detail || {};
          const attPct = d.attendance_pct || d.utilized_pct || 0;
          const attLabel = d.utilized_pct ? (dict.fund_utilized_lbl || 'MPLADS Utilized') : (dict.attendance_lbl || 'House Attendance');
          let metricsHtml = '';
          if (d.total_sittings !== undefined) {
            metricsHtml += '<div class="stat-pill tabular-num">' + escapeHtml(d.sittings_attended + '/' + d.total_sittings) + ' sittings</div>';
          }
          if (d.bills_piloted !== undefined) {
            metricsHtml += '<div class="stat-pill tabular-num">Bills Piloted: ' + d.bills_piloted + '</div>';
          }
          if (d.questions_raised !== undefined) {
            metricsHtml += '<div class="stat-pill tabular-num">Questions: ' + d.questions_raised + '</div>';
          }
          if (d.special_mentions !== undefined) {
            metricsHtml += '<div class="stat-pill tabular-num">Debates/Mentions: ' + d.special_mentions + '</div>';
          }
          if (d.allocated_inr !== undefined) {
            metricsHtml += '<div class="stat-pill tabular-num">Allocated: ₹' + (d.allocated_inr / 10000000).toFixed(2) + ' Cr</div>';
            metricsHtml += '<div class="stat-pill tabular-num">Sanctioned: ₹' + ((d.sanctioned_inr || 0) / 10000000).toFixed(2) + ' Cr</div>';
          }
          legHtml += '<div class="sub-card">' +
            '<div class="sub-card-head"><strong>' + escapeHtml(l.session || l.activity_type) + '</strong><span class="tier-badge badge-verified tabular-num">' + escapeHtml(l.date || '') + '</span></div>' +
            (attPct ? '<div class="bar-row" style="margin:10px 0;"><div class="bar-meta"><span>' + escapeHtml(attLabel) + '</span><strong class="tabular-num"><span data-count="' + attPct + '" data-decimals="1" data-suffix="%">' + attPct + '%</span></strong></div><div class="bar-track"><div class="bar-fill" data-width="' + Math.min(100, attPct) + '%"></div></div></div>' : '') +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;">' + metricsHtml + '</div>' +
            (d.key_sectors ? '<p class="rep-meta">Sectors: ' + escapeHtml(d.key_sectors.join(', ')) + '</p>' : '') +
            '<div style="margin-top:8px;">' + renderSourcePopover(l.source, null, dict) + '</div>' +
          '</div>';
        });
        legHtml += '</div>';
      } else {
        legHtml = '<div class="empty-state">' + escapeHtml(dict.no_leg_data || 'Legislature attendance / MPLADS dataset is currently applicable to Assembly/Parliament members or pending official portal upload.') + '</div>';
      }

      const isCompared = typeof compareQueue !== 'undefined' && compareQueue.includes(p.person_id);
      const sheet = modal.querySelector('.profile-sheet');
      sheet.innerHTML =
        '<div class="dialog-header" style="min-width:0;flex-wrap:wrap;gap:12px;">' +
          '<div class="rep-row" style="min-width:0;flex:1 1 240px;">' +
            renderMonogramAvatar(p, 56) +
            '<div class="rep-details" style="min-width:0;">' +
              '<h2 id="profile-dialog-title" class="card-title" style="word-break:break-word;">' + escapeHtml(primaryName) + '</h2>' +
              '<div class="rep-meta" style="word-break:break-word;">' + allScripts + '</div>' +
              '<div class="rep-meta" style="margin-top:4px;font-weight:600;color:var(--text-secondary);">' + escapeHtml(officeStr) + ', ' + escapeHtml(partyStr) + ', ' + escapeHtml(constName) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="dialog-header-actions" style="min-width:0;flex-wrap:wrap;">' +
            '<a class="btn-secondary m3-btn m3-btn--tonal m3-ripple" style="font-size:0.8rem;" href="/politicians/' + encodeURIComponent(p.person_id) + '">' + svgIcon('externalLink', 14) + ' <span>' + escapeHtml(dict.ssr_permalink_btn || 'Page') + '</span></a>' +
            '<button type="button" class="btn-compare-toggle m3-ripple' + (isCompared ? ' is-added' : '') + '" aria-pressed="' + (isCompared ? 'true' : 'false') + '" onclick="toggleProfileModalCompare(\\'' + escapeHtml(p.person_id) + '\\', this)">' + svgIcon('compare', 14) + ' <span>' + (isCompared ? ('✓ ' + escapeHtml(dict.compared_added || 'Added')) : ('+ ' + escapeHtml(dict.compare_short || 'Compare'))) + '</span></button>' +
            '<button type="button" class="icon-close-btn" onclick="closeProfileModal()" aria-label="' + escapeHtml(dict.close_btn) + '">' + svgIcon('xMark', 18) + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="profile-tabs-sticky" role="tablist" aria-label="Profile sections">' +
          '<button type="button" class="profile-tab-btn active" role="tab" aria-selected="true" data-ptab="record" onclick="switchProfileTab(\\'record\\')">' + escapeHtml(dict.ptab_record || 'Cases & Work') + '</button>' +
          '<button type="button" class="profile-tab-btn" role="tab" aria-selected="false" data-ptab="affidavits" onclick="switchProfileTab(\\'affidavits\\')">' + escapeHtml(dict.ptab_affidavits || 'Affidavits') + '</button>' +
          '<button type="button" class="profile-tab-btn" role="tab" aria-selected="false" data-ptab="elections" onclick="switchProfileTab(\\'elections\\')">' + escapeHtml(dict.ptab_elections || 'Elections') + '</button>' +
          '<button type="button" class="profile-tab-btn" role="tab" aria-selected="false" data-ptab="legislature" onclick="switchProfileTab(\\'legislature\\')">' + escapeHtml(dict.ptab_legislature || 'Legislature') + '</button>' +
          '<button type="button" class="profile-tab-btn" role="tab" aria-selected="false" data-ptab="overview" onclick="switchProfileTab(\\'overview\\')">' + escapeHtml(dict.ptab_overview || 'Offices') + '</button>' +
        '</div>' +
        '<div class="dialog-body" style="min-width:0;">' +
          '<section class="profile-panel" data-ppanel="record" style="display:block;">' +
            '<div class="equal-record-grid">' +
              '<div class="record-col"><h3>' + svgIcon('scales', 17) + ' <span>' + escapeHtml(dict.cases_title) + '</span></h3>' + casesHtml + '</div>' +
              '<div class="record-col"><h3>' + svgIcon('award', 17) + ' <span>' + escapeHtml(dict.achievements_title) + '</span></h3>' + achHtml + '</div>' +
            '</div>' +
          '</section>' +
          '<section class="profile-panel" data-ppanel="all-cases" style="display:none;">' +
            allCasesPanelHtml +
          '</section>' +
          '<section class="profile-panel" data-ppanel="affidavits" style="display:none;">' +
            '<h3 class="panel-heading">' + escapeHtml(dict.affidavits_title) + '</h3>' + affHtml +
          '</section>' +
          '<section class="profile-panel" data-ppanel="elections" style="display:none;">' +
            '<h3 class="panel-heading">' + escapeHtml(dict.electoral_history_title || 'Electoral Performance') + '</h3>' + contestsHtml +
          '</section>' +
          '<section class="profile-panel" data-ppanel="legislature" style="display:none;">' +
            '<h3 class="panel-heading">' + escapeHtml(dict.legislature_title || 'Legislative Activity & Funds') + '</h3>' + legHtml +
          '</section>' +
          '<section class="profile-panel" data-ppanel="overview" style="display:none;">' +
            '<h3 class="panel-heading">' + escapeHtml(dict.offices_held_title || 'Offices & Portfolios Held') + '</h3>' + officesHtml +
          '</section>' +
        '</div>' +
        '<div class="dialog-footer-actions m3-sheet-footer" style="display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:12px 20px;border-top:1px solid var(--outline-variant,var(--border-subtle));background:var(--surface-2,var(--bg-subtle));flex-shrink:0;min-width:0;">' +
          '<button type="button" class="btn-secondary m3-btn m3-btn--text m3-ripple" style="font-size:0.82rem;" onclick="openTargetCorrection(\\'person\\', \\'' + escapeHtml(p.person_id) + '\\')">' + svgIcon('alertCircle', 15) + ' <span>' + escapeHtml(dict.report_btn_short || 'Suggest Correction') + '</span></button>' +
          '<a class="btn-primary m3-btn m3-btn--filled m3-ripple" style="font-size:0.84rem;text-decoration:none;display:inline-flex;align-items:center;gap:6px;" href="/politicians/' + encodeURIComponent(p.person_id) + '">' + svgIcon('externalLink', 15) + ' <span>' + escapeHtml(fullPageLabel) + '</span></a>' +
        '</div>';

      // Keyboard ArrowLeft/ArrowRight navigation across sticky tabs
      const tabBtns = Array.from(sheet.querySelectorAll('.profile-tab-btn'));
      tabBtns.forEach((tb, idx) => {
        tb.addEventListener('keydown', (ev) => {
          if (ev.key === 'ArrowRight') {
            ev.preventDefault();
            const next = tabBtns[(idx + 1) % tabBtns.length];
            next.focus();
            next.click();
          } else if (ev.key === 'ArrowLeft') {
            ev.preventDefault();
            const prev = tabBtns[(idx - 1 + tabBtns.length) % tabBtns.length];
            prev.focus();
            prev.click();
          }
        });
      });

      const firstClose = modal.querySelector('.icon-close-btn');
      if (firstClose) firstClose.focus();
      animateMetersAndCounts(modal);
    }
  `;
}
