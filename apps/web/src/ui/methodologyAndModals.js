// ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Methodology & Neutrality Section, Accessible Corrections Form & Public Change Log Dialogs

import { getSvgIcon } from './icons.js';

export function renderMethodologySection() {
  return `
    <!-- Methodology & Neutrality Section -->
    <section id="section-methodology" class="section-block ladder-card" aria-labelledby="principles-title">
      <div class="card-header">
        <div>
          <span class="tier-label" data-i18n="method_kicker">જાહેર ડેટા નિયમો (Governance Charter)</span>
          <h2 id="principles-title" class="section-heading" style="margin: 4px 0 0;" data-i18n="principles_title">સિદ્ધાંતો અને તટસ્થતા (Non-Partisan Methodology)</h2>
        </div>
        <span class="tier-badge badge-verified">${getSvgIcon('shieldCheck', 14)} <span>DPDP 2023 &amp; 2-Reviewer Audited</span></span>
      </div>

      <div class="methodology-grid">
        <div class="principle-card">
          <div class="principle-icon">${getSvgIcon('shieldCheck', 18)}</div>
          <p data-i18n="p_source"><strong>પુરાવા આધારિત (Source-Backed):</strong> દરેક હકીકત સાથે સત્તાવાર સરકારી દસ્તાવેજ, કોર્ટ આદેશ અથવા ચૂંટણી પંચની લિંક હોય છે. કોઈ પણ પુરાવા વગર માહિતી પ્રકાશિત થતી નથી.</p>
        </div>
        <div class="principle-card">
          <div class="principle-icon">${getSvgIcon('scales', 18)}</div>
          <p data-i18n="p_equal"><strong>સમાન વ્યવહાર (Equal Treatment):</strong> શાસક પક્ષ, વિરોધ પક્ષ અથવા અપક્ષ - તમામ પ્રતિનિધિઓ માટે સમાન ટેમ્પલેટ અને સમાન ક્રમ રાખવામાં આવે છે. સોર્ટિંગ હંમેશા અકારાદિ ક્રમે (Alphabetical) હોય છે.</p>
        </div>
        <div class="principle-card">
          <div class="principle-icon">${getSvgIcon('gavel', 18)}</div>
          <p data-i18n="p_innocence"><strong>નિર્દોષતાનું અનુમાન (Status Taxonomy):</strong> અદાલતી કેસોમાં ક્યારેય પક્ષપાતી લેબલ વાપરવામાં આવતા નથી. કેસની વર્તમાન સ્થિતિ (FIR &rarr; ચાર્જશીટ &rarr; ટ્રાયલ &rarr; નિર્દોષ છૂટકારો) સ્પષ્ટ દર્શાવાય છે.</p>
        </div>
        <div class="principle-card">
          <div class="principle-icon">${getSvgIcon('lock', 18)}</div>
          <p data-i18n="p_privacy"><strong>જાહેર ભૂમિકા સુધી મર્યાદિત:</strong> વ્યક્તિગત ફોન નંબર, રહેઠાણનું સરનામું, આધાર કે પાન નંબર જેવી અંગત માહિતી ક્યારેય પ્રસિદ્ધ કરવામાં આવતી નથી (DPDP Act 2023 compliant).</p>
        </div>
      </div>

      <div class="method-actions">
        <button type="button" class="btn-primary" style="width: auto;" id="btn-report-error" onclick="openCorrectionModal()">
          ${getSvgIcon('alertCircle', 16)}
          <span data-i18n="btn_report_error">ભૂલની જાણ કરો / સુધારો સૂચવો</span>
        </button>
        <button type="button" class="btn-secondary" onclick="openChangeLogModal()">
          ${getSvgIcon('fileText', 16)}
          <span data-i18n="nav_changelog">ફેરફાર લોગ (Change Log)</span>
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
          <h2 id="corr-dialog-title" class="card-title" data-i18n="corr_modal_title">ભૂલ સુધારો / સત્તાવાર પ્રત્યુત્તર (Right of Reply)</h2>
          <p class="rep-meta" data-i18n="corr_modal_desc" style="margin-top: 4px;">ચૂંટાયેલા પ્રતિનિધિ અથવા નાગરિક સત્તાવાર પુરાવા સાથે સુધારો સબમિટ કરી શકે છે. ૭૨ કલાકમાં સમીક્ષા કરવામાં આવશે.</p>
        </div>
        <button type="button" class="icon-close-btn" onclick="closeCorrectionModal()" aria-label="Close">
          ${getSvgIcon('xMark', 18)}
        </button>
      </div>
      <div class="dialog-body">
        <div class="field" style="margin-bottom: 12px;">
          <label for="corr-type" data-i18n="corr_lbl_type">સુધારા પ્રકાર (Type)</label>
          <select id="corr-type" aria-label="Correction submission type">
            <option value="error_report" data-i18n="corr_opt_error">તથ્યલક્ષી ભૂલ રિપોર્ટ (Factual Error Report)</option>
            <option value="source_submission" data-i18n="corr_opt_source">નવો સત્તાવાર સ્રોત (Submit Verified Source)</option>
            <option value="right_of_reply" data-i18n="corr_opt_reply">પ્રતિનિધિ તરફથી સત્તાવાર પ્રત્યુત્તર (Official Right of Reply)</option>
          </select>
        </div>
        <div class="field" style="margin-bottom: 12px;">
          <label for="corr-name" data-i18n="corr_lbl_name">તમારું નામ (Name - Optional)</label>
          <input type="text" id="corr-name" aria-label="Your Name (Optional)" placeholder="તમારું નામ...">
        </div>
        <div class="field" style="margin-bottom: 12px;">
          <label for="corr-email" data-i18n="corr_lbl_email">સંપર્ક ઈમેલ (Email - DPDP સુરક્ષિત / Encrypted Hash)</label>
          <input type="email" id="corr-email" aria-label="Contact Email (DPDP Protected)" placeholder="email@domain.com">
        </div>
        <div class="field" style="margin-bottom: 12px;">
          <label for="corr-msg" data-i18n="corr_lbl_msg">વિગત / પુરાવા લિંક (Details & Evidence URL)</label>
          <textarea id="corr-msg" aria-label="Correction details and evidence URL" rows="4" maxlength="4000"></textarea>
        </div>
        <div id="corr-feedback" class="inline-alert" role="status" aria-live="polite" style="display:none; margin-bottom: 12px;"></div>
        <div class="dialog-footer-actions">
          <button type="button" class="btn-secondary" onclick="closeCorrectionModal()" data-i18n="corr_btn_cancel">રદ કરો</button>
          <button type="button" class="btn-primary" style="width: auto;" onclick="submitCorrection()" data-i18n="corr_btn_submit">સબમિટ કરો (Submit)</button>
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
          <h2 id="changelog-dialog-title" class="card-title" data-i18n="changelog_title">સાર્વજનિક ફેરફાર લોગ અને ઓડિટ ટ્રેલ (Public Change Log)</h2>
          <p class="rep-meta" data-i18n="changelog_desc" style="margin-top: 4px;">સંપાદકીય પારદર્શિતા અને તટસ્થતા માટે દરેક ડેટા ફેરફાર અને સુધારાનો સાર્વજનિક રેકોર્ડ.</p>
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
          <button type="button" class="btn-secondary" onclick="closeChangeLogModal()" data-i18n="close_btn">બંધ કરો</button>
        </div>
      </div>
    </div>
  </div>`;
}
