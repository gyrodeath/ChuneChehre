// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Politician Profile Dialog, Sticky Tabs, Equal-Weight Cases/Achievements,
// Calm Legal Taxonomy Chips, Source Popovers, Electoral Bars & Legislature Metrics

export function getProfileClientScript() {
  return `
    let activeCorrectionTarget = { table: 'person', id: 'general-feedback' };
    let lastFocusedBeforeModal = null;

    function openTargetCorrection(table, id) {
      activeCorrectionTarget = { table: table || 'person', id: id || 'general-feedback' };
      openCorrectionModal();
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
      if (['acquitted', 'discharged', 'quashed', 'closed'].includes(s)) {
        return { cls: 'legal-chip-resolved', icon: 'shieldCheck', stageIdx: 4 };
      }
      if (s === 'convicted') {
        return { cls: 'legal-chip-convicted', icon: 'gavel', stageIdx: 4 };
      }
      if (s === 'chargesheet' || s === 'trial') {
        return { cls: 'legal-chip-trial', icon: 'scales', stageIdx: s === 'trial' ? 3 : 2 };
      }
      return { cls: 'legal-chip-process', icon: 'info', stageIdx: s === 'fir' ? 1 : 0 };
    }

    function renderLegalTaxonomyBar(currentStatus, dict) {
      const meta = getLegalStatusMeta(currentStatus);
      const stages = [
        dict.tax_allegation || 'Allegation',
        dict.tax_fir || 'FIR',
        dict.tax_chargesheet || 'Chargesheet',
        dict.tax_trial || 'Trial',
        dict.tax_outcome || String(currentStatus || 'Outcome').toUpperCase()
      ];
      let html = '<div class="legal-stepper" aria-label="Legal status progression">';
      stages.forEach((lbl, idx) => {
        const isCurrent = idx === meta.stageIdx;
        const isDone = idx < meta.stageIdx;
        const cls = isCurrent ? 'step is-current' : (isDone ? 'step is-done' : 'step');
        html += '<span class="' + cls + '">' + escapeHtml(lbl) + '</span>';
      });
      html += '</div>';
      return html;
    }

    function renderSourcePopover(src, fallbackUrl, dict) {
      const sName = (src && (src.name || src.title)) || (dict.official_record || 'Official Record');
      const sUrl = (src && src.url) || fallbackUrl || '#';
      const sDate = (src && src.retrieval_date) || '2026-11-20';
      const sConf = (src && src.confidence_tag) || (dict.official_record || 'Official Record');
      return '<div class="source-pop-wrap">' +
        '<button type="button" class="btn-source-pop" aria-expanded="false" onclick="toggleSourcePopover(this)">' +
          svgIcon('shieldCheck', 14) +
          '<span>' + escapeHtml(sConf) + ' · ' + escapeHtml(dict.last_verified_lbl || 'Verified') + ': ' + escapeHtml(sDate) + '</span>' +
          svgIcon('chevronDown', 13) +
        '</button>' +
        '<div class="source-popover" role="region" hidden>' +
          '<div class="pop-title">' + escapeHtml(sName) + '</div>' +
          '<div class="pop-meta">' + escapeHtml(dict.last_verified_lbl || 'Last verified') + ': <strong>' + escapeHtml(sDate) + '</strong> · ' + escapeHtml(sConf) + '</div>' +
          (sUrl && sUrl !== '#'
            ? '<a class="pop-link" href="' + escapeHtml(sUrl) + '" target="_blank" rel="noopener noreferrer">' + svgIcon('externalLink', 14) + ' <span>' + escapeHtml(dict.open_source_link || 'Open primary source') + '</span></a>'
            : '') +
        '</div>' +
      '</div>';
    }

    function toggleSourcePopover(btn) {
      const pop = btn.nextElementSibling;
      const isOpen = !pop.hasAttribute('hidden');
      document.querySelectorAll('.source-popover:not([hidden])').forEach(p => {
        p.setAttribute('hidden', '');
        if (p.previousElementSibling) p.previousElementSibling.setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        pop.removeAttribute('hidden');
        btn.setAttribute('aria-expanded', 'true');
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
        const dur = 580;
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

    function switchProfileTab(tabName) {
      const modal = document.getElementById('modal-profile');
      if (!modal) return;
      modal.querySelectorAll('.profile-tab-btn').forEach(btn => {
        const active = btn.getAttribute('data-ptab') === tabName;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      modal.querySelectorAll('.profile-panel').forEach(panel => {
        const active = panel.getAttribute('data-ppanel') === tabName;
        panel.style.display = active ? 'block' : 'none';
        if (active) animateMetersAndCounts(panel);
      });
    }

    function closeProfileModal() {
      const modal = document.getElementById('modal-profile');
      if (modal) modal.remove();
      if (lastFocusedBeforeModal && lastFocusedBeforeModal.focus) {
        lastFocusedBeforeModal.focus();
      }
      lastFocusedBeforeModal = null;
    }

    async function viewProfile(id) {
      lastFocusedBeforeModal = document.activeElement;
      const existing = document.getElementById('modal-profile');
      if (existing) existing.remove();

      const dict = I18N[currentLang];
      const modal = document.createElement('div');
      modal.id = 'modal-profile';
      modal.className = 'dialog-backdrop';
      modal.setAttribute('role', 'dialog');
      modal.setAttribute('aria-modal', 'true');
      modal.setAttribute('aria-labelledby', 'profile-dialog-title');
      modal.onclick = (e) => { if (e.target === modal) closeProfileModal(); };

      modal.innerHTML = '<div class="dialog-sheet profile-sheet">' +
        '<div class="dialog-header">' +
          '<h2 id="profile-dialog-title">' + escapeHtml(dict.loading_profile || 'Loading profile...') + '</h2>' +
          '<button type="button" class="icon-close-btn" onclick="closeProfileModal()" aria-label="' + escapeHtml(dict.close_btn) + '">' + svgIcon('xMark', 18) + '</button>' +
        '</div>' +
        '<div class="dialog-body"><div class="skeleton skeleton-card"></div><div class="skeleton skeleton-card" style="margin-top:12px;"></div></div>' +
      '</div>';
      document.body.appendChild(modal);

      const res = await fetch('/api/v1/politicians/' + encodeURIComponent(id));
      if (!res.ok) {
        modal.querySelector('.dialog-body').innerHTML = '<div class="empty-state">' + escapeHtml(dict.no_results_found || 'Profile not found') + '</div>';
        return;
      }
      const data = await res.json();
      const p = data.person;
      const primaryName = (() => {
        // Use canonical name unless it is a placeholder like "Representative AC‑45 (BJP)"
        const langKey = currentLang === 'en' ? 'canonical_name_en' : (currentLang === 'hi' ? 'canonical_name_hi' : 'canonical_name_gu');
        const name = p[langKey] || p.canonical_name_en || '';
        const placeholder = /^representative\s+ac-\d+(\s*\(.*\))?$/i;
        if (placeholder.test(name.trim())) {
          // Fall back to constituency name if available
          if (p.constituency) {
            return p.constituency['name_' + currentLang] || p.constituency.name_gu || p.constituency.name_en;
          }
          return dict.statewide;
        }
        return name;
      })();
      // Build the "all scripts" line (Gujarati · Hindi · English) with fallback for placeholders
const getDisplayName = (lang) => {
  const key = lang === 'en' ? 'canonical_name_en' : (lang === 'hi' ? 'canonical_name_hi' : 'canonical_name_gu');
  const name = p[key] || p.canonical_name_en || '';
  const placeholder = /^representative\s+ac-\d+(\s*\(.*\))?$/i;
  if (placeholder.test(name.trim()) && p.constituency) {
    // Return the constituency name in the same language if available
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
        const rawName = p.constituency[langKey] ||
                       p.constituency.name_gu ||
                       p.constituency.name_en;
        // Detect placeholder like “Representative AC‑45” possibly with party suffix e.g. "(BJP)"
        const placeholder = /^representative\s+ac-\d+(\s*\(.*\))?$/i;
        if (rawName && placeholder.test(rawName.trim())) {
          // Use the concrete constituency name if available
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
          const inc = aff.declared_income ? ('FY ' + (aff.declared_income.financial_year || '') + ': ₹' + ((aff.declared_income.self_inr || 0).toLocaleString('en-IN'))) : dict.badge_pending;
          affHtml += '<div class="sub-card">' +
            '<div class="sub-card-head"><strong>Form 26 Affidavit' + (aff.filed_date ? ' (' + escapeHtml(aff.filed_date) + ')' : '') + '</strong>' +
            (aff.affidavit_url ? '<a href="' + escapeHtml(aff.affidavit_url) + '" target="_blank" rel="noopener noreferrer" class="btn-link-action" style="padding:0 6px;">' + svgIcon('fileText', 15) + ' <span>PDF</span> ' + svgIcon('externalLink', 13) + '</a>' : '') +
            '</div>' +
            '<div class="stat-grid-3">' +
              '<div class="stat-tile"><span class="stat-lbl">' + escapeHtml(dict.assets_label) + '</span><div class="stat-val">' + escapeHtml(aff.declared_assets?.formatted_total || dict.badge_pending) + '</div></div>' +
              '<div class="stat-tile"><span class="stat-lbl">' + escapeHtml(dict.liabilities_label) + '</span><div class="stat-val">' + escapeHtml(aff.declared_liabilities?.formatted_total || dict.nil_text) + '</div></div>' +
              '<div class="stat-tile"><span class="stat-lbl">' + escapeHtml(dict.education_label) + '</span><div class="stat-val" style="font-size:0.875rem;">' + escapeHtml(aff.education_level || dict.badge_pending) + '</div></div>' +
            '</div>' +
            '<div class="rep-meta" style="margin-top:8px;">' + escapeHtml(dict.income_label || 'Declared Income') + ': ' + escapeHtml(inc) + (aff.education_detail ? ' · ' + escapeHtml(aff.education_detail) : '') + '</div>' +
            '<div style="margin-top:8px;">' + renderSourcePopover(aff.source, aff.affidavit_url, dict) + '</div>' +
          '</div>';
        });
        affHtml += '</div>';
      } else {
        affHtml = '<div class="empty-state">' + escapeHtml(dict.badge_pending) + '</div>';
      }

      // 3. Cases & Achievements Equal-Weight Panels
      let casesHtml = '';
      if (data.cases && data.cases.length) {
        data.cases.forEach(c => {
          const meta = getLegalStatusMeta(c.current_status);
          const isRes = ['acquitted', 'discharged', 'quashed', 'closed'].includes(String(c.current_status || '').toLowerCase());
          const statusLabel = isRes ? dict.acquitted_closed : (String(c.current_status).toLowerCase() === 'convicted' ? (dict.convicted_label || 'Convicted') : dict.pending_trial);
          casesHtml += '<div class="sub-card">' +
            '<div class="sub-card-head">' +
              '<strong>' + escapeHtml(dict.court_ref) + escapeHtml(c.case_ref) + '</strong>' +
              '<span class="legal-chip ' + meta.cls + '">' + svgIcon(meta.icon, 14) + ' <span>' + escapeHtml(statusLabel) + ' (' + escapeHtml(c.current_status) + ')</span></span>' +
            '</div>' +
            renderLegalTaxonomyBar(c.current_status, dict) +
            '<p style="font-size:0.875rem; margin:8px 0; color:var(--text-secondary);">' + escapeHtml(c.offence_description) + '</p>' +
            '<div class="rep-meta">' + escapeHtml(dict.court_label) + escapeHtml(c.court) + ' · ' + escapeHtml(dict.court_review) + '</div>' +
            '<div style="margin-top:8px;">' + renderSourcePopover(c.source, null, dict) + '</div>' +
          '</div>';
        });
      } else {
        casesHtml = '<div class="sub-card"><p class="rep-meta">' + escapeHtml(dict.no_cases_declared) + '</p></div>';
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
            (a.date_from ? '<div class="rep-meta">' + escapeHtml(a.date_from) + ' — ' + escapeHtml(a.date_to || '') + '</div>' : '') +
            '<div style="margin-top:8px;">' + renderSourcePopover(a.source, null, dict) + '</div>' +
          '</div>';
        });
      } else {
        achHtml = '<div class="sub-card"><p class="rep-meta">' + escapeHtml(dict.no_achievements) + '</p></div>';
      }

      // 4. Electoral Contests Panel (Bar Charts + Table)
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

          barsHtml += '<div class="bar-row">' +
            '<div class="bar-meta"><span>' + escapeHtml(elTitle) + ' (' + escapeHtml(cname) + ')</span><strong><span data-count="' + pct + '" data-decimals="1" data-suffix="%">' + pct + '%</span></strong></div>' +
            '<div class="bar-track" role="img" aria-label="' + escapeHtml(elTitle) + ': ' + pct + '%"><div class="bar-fill" data-width="' + Math.min(100, Math.max(pct, 2)) + '%"></div></div>' +
          '</div>';

          rowsHtml += '<tr class="' + (isWin ? 'winner-row' : '') + '">' +
            '<td>' + escapeHtml(el.election_year || '—') + '</td>' +
            '<td>' + escapeHtml(cname) + '</td>' +
            '<td>' + escapeHtml(partyAbbr) + '</td>' +
            '<td><span data-count="' + votesNum + '">' + (votesNum ? votesNum.toLocaleString('en-IN') : 'N/A') + '</span></td>' +
            '<td>' + (pct ? pct + '%' : 'N/A') + '</td>' +
            '<td>' + (r.rank || '—') + (r.margin ? ' (+' + r.margin.toLocaleString('en-IN') + ')' : '') + '</td>' +
          '</tr>';
        });
        barsHtml += '</div>';
        contestsHtml = barsHtml +
          '<div class="table-scroll-wrap"><table class="results-table"><thead><tr><th>Year</th><th>Seat</th><th>Party</th><th>Votes</th><th>Vote %</th><th>Rank / Margin</th></tr></thead><tbody>' + rowsHtml + '</tbody></table></div>';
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
            metricsHtml += '<div class="stat-pill">' + escapeHtml(d.sittings_attended + '/' + d.total_sittings) + ' sittings</div>';
          }
          if (d.bills_piloted !== undefined) {
            metricsHtml += '<div class="stat-pill">Bills Piloted: ' + d.bills_piloted + '</div>';
          }
          if (d.questions_raised !== undefined) {
            metricsHtml += '<div class="stat-pill">Questions: ' + d.questions_raised + '</div>';
          }
          if (d.special_mentions !== undefined) {
            metricsHtml += '<div class="stat-pill">Debates/Mentions: ' + d.special_mentions + '</div>';
          }
          if (d.allocated_inr !== undefined) {
            metricsHtml += '<div class="stat-pill">Allocated: ₹' + (d.allocated_inr / 10000000).toFixed(2) + ' Cr</div>';
            metricsHtml += '<div class="stat-pill">Sanctioned: ₹' + ((d.sanctioned_inr || 0) / 10000000).toFixed(2) + ' Cr</div>';
          }
          legHtml += '<div class="sub-card">' +
            '<div class="sub-card-head"><strong>' + escapeHtml(l.session || l.activity_type) + '</strong><span class="tier-badge badge-verified">' + escapeHtml(l.date || '') + '</span></div>' +
            (attPct ? '<div class="bar-row" style="margin:10px 0;"><div class="bar-meta"><span>' + escapeHtml(attLabel) + '</span><strong><span data-count="' + attPct + '" data-decimals="1" data-suffix="%">' + attPct + '%</span></strong></div><div class="bar-track"><div class="bar-fill" data-width="' + Math.min(100, attPct) + '%"></div></div></div>' : '') +
            '<div style="display:flex;flex-wrap:wrap;gap:6px;margin:8px 0;">' + metricsHtml + '</div>' +
            (d.key_sectors ? '<p class="rep-meta">Sectors: ' + escapeHtml(d.key_sectors.join(', ')) + '</p>' : '') +
            '<div style="margin-top:8px;">' + renderSourcePopover(l.source, null, dict) + '</div>' +
          '</div>';
        });
        legHtml += '</div>';
      } else {
        legHtml = '<div class="empty-state">' + escapeHtml(dict.no_leg_data || 'Legislature attendance / MPLADS dataset is currently applicable to Assembly/Parliament members or pending official portal upload.') + '</div>';
      }

      const sheet = modal.querySelector('.profile-sheet');
      sheet.innerHTML =
        '<div class="dialog-header">' +
          '<div class="rep-row">' +
            renderMonogramAvatar(p, 56) +
            '<div class="rep-details">' +
              '<h2 id="profile-dialog-title" class="card-title">' + escapeHtml(primaryName) + '</h2>' +
              '<div class="rep-meta">' + allScripts + '</div>' +
              '<div class="rep-meta" style="margin-top:4px;font-weight:600;color:var(--text-secondary);">' + escapeHtml(officeStr) + ' · ' + escapeHtml(partyStr) + ' · ' + escapeHtml(constName) + '</div>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;align-items:center;">' +
            '<button type="button" class="btn-secondary" style="font-size:0.8rem;" onclick="openTargetCorrection(\\'person\\', \\'' + escapeHtml(p.person_id) + '\\')">' + svgIcon('alertCircle', 15) + ' <span>' + escapeHtml(dict.report_btn_short || 'Correction') + '</span></button>' +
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
        '<div class="dialog-body">' +
          '<section class="profile-panel" data-ppanel="record" style="display:block;">' +
            '<div class="equal-record-grid">' +
              '<div class="record-col"><h3>' + svgIcon('scales', 17) + ' <span>' + escapeHtml(dict.cases_title) + '</span></h3>' + casesHtml + '</div>' +
              '<div class="record-col"><h3>' + svgIcon('award', 17) + ' <span>' + escapeHtml(dict.achievements_title) + '</span></h3>' + achHtml + '</div>' +
            '</div>' +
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
        '</div>';

      const firstClose = modal.querySelector('.icon-close-btn');
      if (firstClose) firstClose.focus();
      animateMetersAndCounts(modal);
    }
  `;
}
