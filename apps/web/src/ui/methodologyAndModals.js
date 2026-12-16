// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Methodology & Neutrality Section, Accessible Corrections Form & Public Change Log Dialogs

import { getSvgIcon } from './icons.js';

export function renderMethodologySection() {
  return `
    <!-- Methodology & Neutrality Section -->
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
    </section>`;
}

export function renderCorrectionModal() {
  return `
  <!-- Correction / Right of Reply Modal -->
  <div id="modal-correction" class="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="corr-dialog-title" style="display:none;" onclick="if(event.target===this)closeCorrectionModal()">
    <div class="dialog-sheet">
      <div class="dialog-header">
        <div>
          <h2 id="corr-dialog-title" class="card-title" data-i18n="corr_modal_title">Correction / Official Right of Reply</h2>
          <p class="rep-meta" data-i18n="corr_modal_desc" style="margin-top: 4px;">Elected representatives or citizens may submit factual corrections with primary evidence. Reviewed within 72 hours.</p>
        </div>
        <button type="button" class="icon-close-btn" onclick="closeCorrectionModal()" aria-label="Close">
          ${getSvgIcon('xMark', 18)}
        </button>
      </div>
      <div class="dialog-body">
        <div class="field" style="margin-bottom: 12px;">
          <label for="corr-type" data-i18n="corr_lbl_type">Submission Type</label>
          <select id="corr-type" aria-label="Correction submission type">
            <option value="error_report" data-i18n="corr_opt_error">Factual Error Report</option>
            <option value="source_submission" data-i18n="corr_opt_source">Submit Verified Source</option>
            <option value="right_of_reply" data-i18n="corr_opt_reply">Official Right of Reply (Representative Office)</option>
          </select>
        </div>
        <div class="field" style="margin-bottom: 12px;">
          <label for="corr-name" data-i18n="corr_lbl_name">Your Name (Optional)</label>
          <input type="text" id="corr-name" aria-label="Your Name (Optional)" placeholder="Your name (optional)...">
        </div>
        <div class="field" style="margin-bottom: 12px;">
          <label for="corr-email" data-i18n="corr_lbl_email">Contact Email (DPDP Protected)</label>
          <input type="email" id="corr-email" aria-label="Contact Email (DPDP Protected)" placeholder="email@domain.com">
        </div>
        <div class="field" style="margin-bottom: 12px;">
          <label for="corr-msg" data-i18n="corr_lbl_msg">Details &amp; Primary Evidence URL</label>
          <textarea id="corr-msg" aria-label="Correction details and evidence URL" rows="4" maxlength="4000"></textarea>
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
  <!-- Public Change Log Modal (Feature F6 & Principle 6) -->
  <div id="modal-changelog" class="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="changelog-dialog-title" style="display:none;" onclick="if(event.target===this)closeChangeLogModal()">
    <div class="dialog-sheet">
      <div class="dialog-header">
        <div>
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
