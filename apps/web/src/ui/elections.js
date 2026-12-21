// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Feature F5: Elections in My Region UI Section & Client Renderer
// Hybrid M3 Design: Editorial Civic Ledger table precision + collapsible RPA disclosure.

import { getSvgIcon } from './icons.js';

export function renderElectionsSection() {
  return `
    <!-- Elections in My Region (F5) -->
    <section id="section-elections" class="section-block ed-elections-section" aria-labelledby="elections-title">
      <div class="ed-folio-row">
        <span class="ed-folio-idx">04 / ELECTIONS</span>
        <span class="ed-folio-meta">ECI &amp; SEC Certified</span>
      </div>

      <div class="elections-header">
        <div>
          <h2 class="section-heading" id="elections-title" data-i18n="elections_title" style="margin: 0 0 4px 0;">Elections in My Region</h2>
          <p id="elections-desc" class="rep-meta" data-i18n="elections_desc">View past and upcoming elections for your region, official schedules, candidate affidavits, and certified results.</p>
        </div>
        <div class="elections-filter-wrap">
          <div class="m3-field m3-field--select">
            <div class="m3-field-box">
              <select id="sel-elections-ac" class="m3-field-control" aria-label="Filter elections by Assembly Constituency" style="appearance:none;-webkit-appearance:none;-moz-appearance:none;background-image:none;padding-right:42px;" onchange="onElectionRegionChange()">
                <option value="" data-i18n="all_elections_opt">All Gujarat Elections...</option>
              </select>
              <label for="sel-elections-ac" class="m3-field-label is-floating" data-i18n="label_ac">Assembly Constituency</label>
              <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Collapsible Statutory Silence Notice (RPA 1951 s.126/126A) -->
      <div class="m3-disclosure rpa-disclosure" role="note">
        <button type="button" class="m3-disclosure-trigger m3-ripple" aria-expanded="false" aria-controls="rpa-disclosure-panel" onclick="toggleElectionDisclosure(this)">
          <span style="display:inline-flex;align-items:center;gap:8px;min-width:0;">
            ${getSvgIcon('lock', 16)}
            <span>RPA 1951 s.126/126A Statutory Silence Notice</span>
            <span class="tier-badge badge-verified" style="font-size:0.7rem;padding:2px 8px;">ECI &amp; SEC</span>
          </span>
          <span class="m3-disclosure-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
        </button>
        <div class="m3-disclosure-panel" id="rpa-disclosure-panel">
          <div class="m3-disclosure-inner">
            <div class="m3-disclosure-content">
              <span id="rpa-silence-notice" data-i18n="rpa_silence_badge"><strong>RPA 1951 s.126/126A Compliant:</strong> 48-hour statutory silence window strictly enforced. Zero opinion polls or exit polls.</span>
            </div>
          </div>
        </div>
      </div>

      <div id="elections-container" class="stack-md">
        <div class="m3-progress-linear" role="status" aria-label="Loading elections"><div class="m3-progress-linear-bar"></div></div>
        <div class="skeleton skeleton-card"></div>
      </div>
    </section>`;
}

export function getElectionsClientScript() {
  return `
    function toggleElectionDisclosure(btn) {
      const wrap = btn && btn.closest ? btn.closest('.m3-disclosure') : null;
      if (!wrap) return;
      const open = !wrap.classList.contains('is-open');
      wrap.classList.toggle('is-open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    function toggleAllCandidates(btn) {
      const wrap = btn.closest('.table-expand-block');
      if (!wrap) return;
      const hiddenRows = wrap.querySelectorAll('tr.extra-cand-row');
      const expanded = btn.getAttribute('aria-expanded') === 'true';
      hiddenRows.forEach(tr => { tr.style.display = expanded ? 'none' : 'table-row'; });
      btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
      const span = btn.querySelector('span');
      if (span) span.textContent = expanded ? btn.getAttribute('data-more') : btn.getAttribute('data-less');
    }

    async function loadElections(constituencyId) {
      const dict = I18N[currentLang];
      const cont = document.getElementById('elections-container');
      if (!cont) return;
      cont.setAttribute('aria-busy', 'true');
      cont.innerHTML = '<div class="m3-progress-linear" role="status" aria-label="Loading elections"><div class="m3-progress-linear-bar"></div></div><div class="skeleton skeleton-card" style="margin-top:8px;"></div>';

      let url = '/api/v1/elections';
      if (constituencyId) url += '?constituencyId=' + encodeURIComponent(constituencyId);

      let data;
      try {
        const res = await fetch(url);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        data = await res.json();
      } catch (err) {
        cont.removeAttribute('aria-busy');
        cont.innerHTML = '<div class="empty-state" role="alert" style="border-color:var(--error-border);background:var(--error-bg);color:var(--error-text);">' +
          escapeHtml((dict.net_err || 'Network error:') + ' ' + err.message) +
          ' <div style="margin-top:8px;"><button type="button" class="btn-secondary m3-btn m3-btn--outlined" onclick="onElectionRegionChange()">' + escapeHtml(dict.retry_btn || 'Retry') + '</button></div></div>';
        return;
      }
      const items = data.items || [];
      cont.removeAttribute('aria-busy');
      cont.innerHTML = '';

      if (items.length === 0) {
        cont.innerHTML = '<div class="empty-state" data-state="empty">' + escapeHtml(dict.no_data_level) + '</div>';
        return;
      }

      items.forEach((e) => {
        const card = document.createElement('article');
        card.className = 'ladder-card ed-election-ledger';
        const isUpcoming = e.status && e.status.startsWith('upcoming');
        const badgeClass = isUpcoming ? 'badge-pending' : 'badge-verified';
        const badgeIcon = svgIcon(isUpcoming ? 'clock' : 'checkCircle', 14);
        const badgeText = isUpcoming ? (e.coverage_badge || dict.badge_pending) : dict.badge_verified;
        const eTitle = e['title_' + currentLang] || e.title_gu || e.title_en || (e.election_type + ' ' + (e.election_year || ''));
        const regionName = e.constituency ? (e.constituency['name_' + currentLang] || e.constituency.name_gu || e.constituency.name_en) : dict.statewide;

        let scheduleHtml = '';
        if (e.schedule) {
          const sch = e.schedule;
          const steps = [
            { lbl: dict.sch_notif || 'Notification', val: sch.notification_date || 'N/A', cls: '' },
            { lbl: dict.sch_nom || 'Nominations', val: sch.nomination_deadline || 'N/A', cls: '' },
            { lbl: dict.sch_scrut || 'Scrutiny', val: sch.scrutiny_date || 'N/A', cls: '' },
            { lbl: dict.sch_with || 'Withdrawal', val: sch.withdrawal_deadline || 'N/A', cls: '' },
            { lbl: dict.sch_poll || 'Polling Day', val: sch.polling_date || e.polling_date || 'N/A', cls: 'is-poll' },
            { lbl: dict.sch_count || 'Counting', val: sch.counting_date || e.counting_date || 'N/A', cls: 'is-count' }
          ];
          scheduleHtml = '<div class="ed-ledger-section"><div class="tier-label ed-mono-label" style="margin-bottom:8px;">' + escapeHtml(dict.schedule_title) + '</div><div class="timeline ed-sched-strip">' +
            steps.map(st => '<div class="timeline-step ed-sched-step ' + st.cls + '"><div class="label">' + escapeHtml(st.lbl) + '</div><div class="val tabular-num">' + escapeHtml(st.val) + '</div></div>').join('') +
            '</div></div>';
        }

        let tableHtml = '';
        if (e.candidates && e.candidates.length > 0) {
          const capCount = 8;
          const totalCands = e.candidates.length;
          let barsHtml = '';
          const rankedCands = e.candidates.filter(c => parseFloat(c.result?.vote_share_pct || 0) > 0).slice(0, 4);
          if (rankedCands.length > 0) {
            barsHtml = '<div class="chart-card ed-bars-card"><div class="chart-title">' + svgIcon('barChart', 15) + ' <span>' + escapeHtml(dict.vote_share_chart_title || 'Vote Share (%)') + '</span></div>' +
              rankedCands.map(c => {
                const pName = c.person ? formatPersonName(c.person) : (c.candidacy?.person_id || 'Candidate');
                const pAbbr = c.party ? c.party.abbreviation : dict.independent;
                const pct = parseFloat(c.result?.vote_share_pct || 0);
                return '<div class="bar-row"><div class="bar-meta"><span>' + escapeHtml(pName) + ' <span class="rep-meta">(' + escapeHtml(pAbbr) + ')</span></span><strong class="tabular-num"><span data-count="' + pct + '" data-decimals="1" data-suffix="%">' + pct + '%</span></strong></div>' +
                  '<div class="bar-track" role="img" aria-label="' + escapeHtml(pName) + ': ' + pct + '%"><div class="bar-fill" data-width="' + Math.min(100, Math.max(pct, 2)) + '%"></div></div></div>';
              }).join('') +
            '</div>';
          }

          let rowsHtml = '';
          e.candidates.forEach((cand, idx) => {
            const p = cand.person;
            const r = cand.result;
            const party = cand.party;
            const isWinner = r?.is_winner || cand.candidacy?.rank === 1;
            const pName = p ? formatPersonName(p) : (cand.candidacy?.person_id || 'Candidate');
            const partyStr = party ? formatPartyName(party) : (cand.candidacy?.symbol_name || dict.independent);
            const votes = r?.votes_received ? r.votes_received.toLocaleString('en-IN') : 'N/A';
            const pct = r?.vote_share_pct ? r.vote_share_pct + '%' : 'N/A';
            const margin = r?.margin ? '+' + r.margin.toLocaleString('en-IN') : '—';
            const affCell = cand.affidavit_url
              ? (typeof renderSourcePopover === 'function'
                ? renderSourcePopover({ name: 'Form 26 Affidavit — ' + pName, url: cand.affidavit_url, confidence_tag: 'Form 26', retrieval_date: e.polling_date || '' }, cand.affidavit_url, dict)
                : '<a href="' + escapeHtml(cand.affidavit_url) + '" target="_blank" rel="noopener noreferrer" class="btn-link-action" style="padding:0 6px;">' + svgIcon('fileText', 14) + ' <span>Form 26</span></a>')
              : '<span class="rep-meta">—</span>';
            const nameHtml = p
              ? '<button type="button" class="table-person-btn" onclick="viewProfile(this.dataset.pid)" data-pid="' + escapeHtml(p.person_id) + '">' + escapeHtml(pName) + '</button>'
              : escapeHtml(pName);
            const winnerBadge = isWinner ? ' <span class="tier-badge badge-verified" style="font-size:0.72rem;padding:2px 8px;">' + escapeHtml(dict.winner_label) + '</span>' : '';
            const isExtra = idx >= capCount;
            rowsHtml += '<tr class="' + (isWinner ? 'winner-row ' : '') + (isExtra ? 'extra-cand-row' : '') + '"' + (isExtra ? ' style="display:none;"' : '') + '>' +
              '<td class="tabular-num" style="font-weight:700;white-space:nowrap;">' + (isWinner ? svgIcon('award', 14) + ' ' : '') + (r?.rank || (idx + 1)) + '</td>' +
              '<td>' + nameHtml + winnerBadge + '</td>' +
              '<td class="rep-meta">' + escapeHtml(partyStr) + '</td>' +
              '<td class="num tabular-num" style="font-weight:600;white-space:nowrap;">' + escapeHtml(votes) + '</td>' +
              '<td class="num tabular-num" style="white-space:nowrap;">' + escapeHtml(pct) + '</td>' +
              '<td class="num rep-meta tabular-num" style="white-space:nowrap;">' + escapeHtml(margin) + '</td>' +
              '<td style="white-space:nowrap;">' + affCell + '</td>' +
            '</tr>';
          });

          let statsSummary = '';
          if (e.total_voters || e.turnout_pct) {
            statsSummary = '<div class="ed-elec-kpi-row">' +
              (e.total_voters ? '<span class="stat-pill tabular-num">' + escapeHtml(dict.voters_label) + ': <strong>' + e.total_voters.toLocaleString('en-IN') + '</strong></span>' : '') +
              (e.total_votes_polled ? '<span class="stat-pill tabular-num">' + escapeHtml(dict.polled_label || 'Polled') + ': <strong>' + e.total_votes_polled.toLocaleString('en-IN') + '</strong></span>' : '') +
              (e.turnout_pct ? '<span class="stat-pill is-accent tabular-num">' + escapeHtml(dict.turnout_label) + ': <strong>' + e.turnout_pct + '%</strong></span>' : '') +
              (e.nota_votes ? '<span class="stat-pill tabular-num">' + escapeHtml(dict.nota_label) + ': <strong>' + e.nota_votes.toLocaleString('en-IN') + '</strong></span>' : '') +
            '</div>';
          }

          const moreLabel = (dict.show_all_cands || 'Show all') + ' (' + totalCands + ')';
          const lessLabel = dict.show_fewer_cands || 'Show top ' + capCount;
          const expandBtn = totalCands > capCount
            ? '<div class="table-expand-bar"><button type="button" class="btn-secondary m3-btn m3-btn--tonal m3-ripple" aria-expanded="false" data-more="' + escapeHtml(moreLabel) + '" data-less="' + escapeHtml(lessLabel) + '" onclick="toggleAllCandidates(this)"><span>' + escapeHtml(moreLabel) + '</span></button></div>'
            : '';

          tableHtml = '<div class="table-expand-block ed-ledger-section">' + statsSummary + barsHtml +
            '<div class="table-scroll-wrap ed-ledger-scroll"><table class="results-table ed-ledger-table"><caption class="sr-only">' + escapeHtml(eTitle) + '</caption><thead><tr>' +
              '<th scope="col">' + escapeHtml(dict.th_rank || 'Rank') + '</th>' +
              '<th scope="col">' + escapeHtml(dict.th_cand || 'Candidate') + '</th>' +
              '<th scope="col">' + escapeHtml(dict.th_party || 'Party') + '</th>' +
              '<th scope="col" class="num">' + escapeHtml(dict.th_votes || 'Votes') + '</th>' +
              '<th scope="col" class="num">' + escapeHtml(dict.th_pct || 'Vote %') + '</th>' +
              '<th scope="col" class="num">' + escapeHtml(dict.th_margin || 'Margin') + '</th>' +
              '<th scope="col">' + escapeHtml(dict.th_aff || 'Affidavit') + '</th>' +
            '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' + expandBtn + '</div>';
        } else if (isUpcoming) {
          const notes = e['notes_' + currentLang] || e.notes_gu || e.notes_en || 'Official notification pending.';
          tableHtml = '<div class="upcoming-note ed-ledger-section">' + svgIcon('info', 16) + ' <div><strong>' + escapeHtml(dict.awaiting_notif || 'Awaiting Official Notification:') + '</strong> ' + escapeHtml(notes) + '</div></div>';
        }

        const srcTitle = (e.source && (e.source.name || e.source.title)) || 'Election Commission of India / SEC Gujarat';
        const srcUrl = e.source?.url || 'https://results.eci.gov.in';

        card.innerHTML = '<div class="card-header ed-ledger-head">' +
          '<div style="min-width:0;flex:1 1 240px;"><span class="tier-label ed-mono-label">' + escapeHtml(String(e.election_type || '').replace(/_/g, ' ')) + ' · ' + escapeHtml(regionName) + ' · ' + escapeHtml(e.phase || 'Single Phase') + '</span>' +
          '<h3 class="card-title" style="margin-top:4px;">' + escapeHtml(eTitle) + '</h3></div>' +
          '<span class="tier-badge ' + badgeClass + '">' + badgeIcon + ' <span>' + escapeHtml(badgeText) + '</span></span>' +
        '</div>' +
        scheduleHtml +
        tableHtml +
        '<div class="card-footer-bar ed-ledger-foot">' +
          '<a href="' + escapeHtml(srcUrl) + '" target="_blank" rel="noopener noreferrer" class="source-tag">' + svgIcon('shieldCheck', 15) + ' <span>' + escapeHtml(srcTitle) + '</span> ' + svgIcon('externalLink', 13) + '</a>' +
          '<span class="rep-meta">' + escapeHtml(e.silence_period_rules || 'RPA 1951 s.126/126A Compliant') + '</span>' +
        '</div>';
        cont.appendChild(card);
      });
      animateMetersAndCounts(cont);
    }
  `;
}
