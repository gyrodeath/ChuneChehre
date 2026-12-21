// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Methodology & Neutrality Charter, 9-Stage Presumption-of-Innocence Taxonomy,
// Folded Public Change Log & Open Data Panel, and M3 Floating Dialogs.

import { getSvgIcon } from './icons.js';

const LEGAL_TAXONOMY_STAGES = [
  { key: 'allegation', label: '1. Allegation', cat: 'process', tip: 'Unverified public claim prior to police or court proceedings.' },
  { key: 'fir', label: '2. FIR', cat: 'process', tip: 'Police complaint initiating investigation — not a finding of guilt.' },
  { key: 'chargesheet', label: '3. Chargesheet', cat: 'trial', tip: 'Formal accusations filed before a court; trial pending.' },
  { key: 'trial', label: '4. Trial', cat: 'trial', tip: 'Active court proceedings with evidence and witnesses.' },
  { key: 'convicted', label: '5. Convicted', cat: 'convicted', tip: 'Court conviction judgment (may remain under appeal or stay).' },
  { key: 'acquitted', label: '6. Acquitted', cat: 'resolved', tip: 'Resolved: Court found the accused not guilty.' },
  { key: 'discharged', label: '7. Discharged', cat: 'resolved', tip: 'Resolved: Released before trial for insufficient grounds.' },
  { key: 'quashed', label: '8. Quashed', cat: 'resolved', tip: 'Resolved: High Court or Supreme Court set aside proceedings.' },
  { key: 'closed', label: '9. Closed', cat: 'resolved', tip: 'Resolved: Closure report accepted or formally disposed.' }
];

export function renderMethodologySection() {
  return `
    <!-- Methodology, Neutrality Charter, Change Log & Open Data -->
    <section id="section-methodology" class="section-block registry-panel" aria-labelledby="principles-title">
      <div class="card-header">
        <div>
          <span class="tier-label" data-i18n="method_kicker">Public Data Governance Charter</span>
          <h2 id="principles-title" class="section-heading" style="margin: 4px 0 0;" data-i18n="principles_title">Principles &amp; Non-Partisan Methodology</h2>
        </div>
        <span class="tier-badge badge-verified">${getSvgIcon('shieldCheck', 14)} <span>DPDP 2023 &amp; 2-Reviewer Audited</span></span>
      </div>

      <div class="methodology-grid">
        <div class="principle-card">
          <div class="principle-icon">${getSvgIcon('shieldCheck', 18)}</div>
          <p data-i18n="p_source"><strong>Source-Backed:</strong> Every fact displays an official government document, court order, or ECI verification link. No source, no publication.</p>
        </div>
        <div class="principle-card">
          <div class="principle-icon">${getSvgIcon('scales', 18)}</div>
          <p data-i18n="p_equal"><strong>Equal Treatment:</strong> Ruling party, opposition, or independents use the identical template, fields, and ordering. Default sort is strictly alphabetical, never by party.</p>
        </div>
        <div class="principle-card">
          <div class="principle-icon">${getSvgIcon('gavel', 18)}</div>
          <p data-i18n="p_innocence"><strong>Presumption of Innocence:</strong> Legal matters strictly use official stage taxonomy from Allegation through FIR, Chargesheet, Trial, and Acquitted/Closed.</p>
        </div>
        <div class="principle-card">
          <div class="principle-icon">${getSvgIcon('lock', 18)}</div>
          <p data-i18n="p_privacy"><strong>Public Role Data Only:</strong> We never collect or publish personal phone numbers, home addresses, Aadhaar, PAN, or minor family details (DPDP Act 2023).</p>
        </div>
      </div>

      <!-- 9-Stage Presumption-of-Innocence Legal Status Taxonomy -->
      <div class="sub-card m3-taxonomy-card">
        <div class="sub-card-head">
          <h3 class="card-title">9-Stage Legal Status Taxonomy</h3>
          <span class="tier-label">Presumption of Innocence</span>
        </div>
        <p class="rep-meta">Hover or focus any stage pill to see how criminal case disclosures are classified strictly by official court record.</p>
        <div class="m3-legal-stepper" role="list" aria-label="9-stage legal status taxonomy">
          ${LEGAL_TAXONOMY_STAGES.map((st) => `
            <span class="m3-legal-stage is-current cat-${st.cat}" role="listitem" tabindex="0" data-tooltip="${st.tip}">${st.label}</span>`).join('')}
        </div>
      </div>

      <!-- Right of Reply & Change Log -->
      <div class="method-actions">
        <button type="button" class="btn-primary" id="btn-report-error" onclick="openCorrectionModal()">
          ${getSvgIcon('alertCircle', 16)}
          <span data-i18n="btn_report_error">Report Error or Right of Reply</span>
        </button>
        <button type="button" class="btn-secondary" onclick="openChangeLogModal()">
          ${getSvgIcon('fileText', 16)}
          <span data-i18n="nav_changelog">Change Log</span>
        </button>
      </div>

      <!-- Public Change Log Slot (folded cleanly inside Methodology) -->
      <div class="sub-card m3-changelog-card">
        <div class="sub-card-head">
          <div>
            <h3 class="card-title" data-i18n="changelog_title">Public Change Log &amp; Audit Trail</h3>
            <p class="rep-meta" data-i18n="changelog_desc">Public record of all data modifications, delimitation updates, and verified corrections.</p>
          </div>
          <button type="button" class="btn-secondary" onclick="openChangeLogModal()">
            ${getSvgIcon('fileText', 15)}
            <span>Open full log</span>
          </button>
        </div>
        <div id="methodology-changelog-slot" class="m3-changelog-slot">
          <p class="rep-meta">Use <strong>Open full log</strong> above to inspect verified administrative, delimitation, and court-order updates from <code>/api/v1/changelog</code>.</p>
        </div>
      </div>

      <!-- Open Data & Machine-Readable Exports (folded cleanly inside Methodology) -->
      <div class="sub-card m3-opendata-card">
        <div class="sub-card-head">
          <div>
            <h3 class="card-title">Open Data &amp; API</h3>
            <p class="rep-meta">Structured, DPDP-compliant public records available as OpenAPI 3.1 schema and JSON exports.</p>
          </div>
          <span class="tier-badge badge-verified">${getSvgIcon('checkCircle', 13)} <span>Zero PII</span></span>
        </div>
        <div class="m3-opendata-links">
          <a href="/api/openapi.json" target="_blank" rel="noopener noreferrer" class="btn-secondary">
            ${getSvgIcon('fileText', 15)}
            <span data-i18n="footer_nav_api">OpenAPI 3.1 Spec</span>
          </a>
          <a href="/api/v1/export/politicians.json" target="_blank" rel="noopener noreferrer" class="btn-secondary">
            ${getSvgIcon('download', 15)}
            <span>Politicians JSON</span>
          </a>
          <a href="/api/v1/export/elections.json" target="_blank" rel="noopener noreferrer" class="btn-secondary">
            ${getSvgIcon('download', 15)}
            <span>Elections JSON</span>
          </a>
        </div>
      </div>
    </section>`;
}

export function renderCorrectionModal() {
  return `
  <!-- Correction / Right of Reply M3 Floating Dialog -->
  <div id="modal-correction" class="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="corr-dialog-title" style="display:none;" onclick="if(event.target===this)closeCorrectionModal()">
    <div class="dialog-sheet m3-dialog">
      <div class="dialog-header">
        <div class="dialog-header-text">
          <h2 id="corr-dialog-title" class="card-title" data-i18n="corr_modal_title">Correction / Official Right of Reply</h2>
          <p class="rep-meta" data-i18n="corr_modal_desc" style="margin-top: 4px;">Elected representatives or citizens may submit factual corrections with primary evidence. Reviewed within 72 hours.</p>
        </div>
        <button type="button" class="icon-close-btn" onclick="closeCorrectionModal()" aria-label="Close">
          ${getSvgIcon('xMark', 18)}
        </button>
      </div>
      <div class="dialog-body">
        <div class="field m3-field m3-field--select is-filled" style="margin-bottom: 14px;">
          <div class="m3-field-box">
            <select id="corr-type" class="m3-field-control" aria-label="Correction submission type">
              <option value="error_report" data-i18n="corr_opt_error">Factual Error Report</option>
              <option value="source_submission" data-i18n="corr_opt_source">Submit Verified Source</option>
              <option value="right_of_reply" data-i18n="corr_opt_reply">Official Right of Reply (Representative Office)</option>
            </select>
            <label for="corr-type" class="m3-field-label" data-i18n="corr_lbl_type">Submission Type</label>
            <span class="m3-field-chevron" aria-hidden="true">${getSvgIcon('chevronDown', 18)}</span>
          </div>
        </div>
        <div class="field m3-field" style="margin-bottom: 14px;">
          <div class="m3-field-box">
            <input type="text" id="corr-name" class="m3-field-control" aria-label="Your Name (Optional)" placeholder=" ">
            <label for="corr-name" class="m3-field-label" data-i18n="corr_lbl_name">Your Name (Optional)</label>
          </div>
        </div>
        <div class="field m3-field" style="margin-bottom: 14px;">
          <div class="m3-field-box">
            <input type="email" id="corr-email" class="m3-field-control" aria-label="Contact Email (DPDP Protected)" placeholder=" ">
            <label for="corr-email" class="m3-field-label" data-i18n="corr_lbl_email">Contact Email (DPDP Protected)</label>
          </div>
        </div>
        <div class="field m3-field m3-field--textarea" style="margin-bottom: 14px;">
          <div class="m3-field-box">
            <textarea id="corr-msg" class="m3-field-control" aria-label="Correction details and evidence URL" rows="4" maxlength="4000" placeholder=" "></textarea>
            <label for="corr-msg" class="m3-field-label" data-i18n="corr_lbl_msg">Details &amp; Primary Evidence URL</label>
          </div>
        </div>
        <div id="corr-feedback" class="inline-alert" role="status" aria-live="polite" style="display:none; margin-bottom: 12px;"></div>
        <div class="dialog-footer-actions">
          <button type="button" class="btn-secondary" onclick="closeCorrectionModal()" data-i18n="corr_btn_cancel">Cancel</button>
          <button type="button" class="btn-primary" onclick="submitCorrection()" data-i18n="corr_btn_submit">Submit Request</button>
        </div>
      </div>
    </div>
  </div>`;
}

export function renderChangeLogModal() {
  return `
  <!-- Public Change Log M3 Floating Dialog (Feature F6 & Principle 6) -->
  <div id="modal-changelog" class="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="changelog-dialog-title" style="display:none;" onclick="if(event.target===this)closeChangeLogModal()">
    <div class="dialog-sheet m3-dialog">
      <div class="dialog-header">
        <div class="dialog-header-text">
          <h2 id="changelog-dialog-title" class="card-title" data-i18n="changelog_title">Public Change Log &amp; Audit Trail</h2>
          <p class="rep-meta" data-i18n="changelog_desc" style="margin-top: 4px;">Public record of all data modifications, delimitation updates, and verified corrections for editorial transparency.</p>
        </div>
        <button type="button" class="icon-close-btn" onclick="closeChangeLogModal()" aria-label="Close">
          ${getSvgIcon('xMark', 18)}
        </button>
      </div>
      <div class="dialog-body">
        <div id="changelog-list" class="stack-md">
          <div class="skeleton skeleton-card"></div>
        </div>
        <div class="dialog-footer-actions" style="margin-top: 16px;">
          <button type="button" class="btn-secondary" onclick="closeChangeLogModal()" data-i18n="close_btn">Close</button>
        </div>
      </div>
    </div>
  </div>`;
}
