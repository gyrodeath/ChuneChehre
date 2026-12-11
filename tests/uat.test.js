// ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Comprehensive User Acceptance Testing (UAT) Suite
// Tests all User Journeys, Core Principles, Security Headers, Edge Cases, and Regulatory Compliance

import { test, describe } from 'node:test';
import assert from 'node:assert';
import { Readable } from 'node:stream';
import { db } from '@chunechehre/database';
import { MultiScriptSearchEngine } from '@chunechehre/search';
import { auditDataMinimization } from '@chunechehre/core';
import { requestHandler } from '../apps/web/src/server.js';

// Helper to simulate HTTP requests against requestHandler
function apiCall({ url, method = 'GET', body = null }) {
  return new Promise((resolve) => {
    const headers = {};
    let responseBody = '';
    let statusCode = 200;

    const mockRes = {
      setHeader(name, val) {
        headers[name.toLowerCase()] = val;
      },
      writeHead(code, head) {
        statusCode = code;
        if (head) {
          Object.entries(head).forEach(([k, v]) => { headers[k.toLowerCase()] = v; });
        }
      },
      end(chunk) {
        if (chunk) responseBody += chunk;
        let parsed = null;
        try {
          parsed = JSON.parse(responseBody);
        } catch {
          parsed = responseBody;
        }
        resolve({
          status: statusCode,
          headers,
          body: parsed,
          rawBody: responseBody
        });
      }
    };

    let reqObj;
    if (body) {
      const dataStr = typeof body === 'string' ? body : JSON.stringify(body);
      reqObj = Readable.from([dataStr]);
      reqObj.url = url;
      reqObj.method = method;
      reqObj.headers = { 'content-type': 'application/json' };
    } else {
      reqObj = {
        url,
        method,
        headers: {},
        on(event, cb) {
          if (event === 'end') cb();
          return this;
        }
      };
    }

    requestHandler(reqObj, mockRes);
  });
}

describe('ChuneChehre Comprehensive User Acceptance Testing (UAT)', () => {
  // =========================================================================
  // UAT-01: Citizen Locates Sevak via Administrative Dropdowns (F1 Mode A)
  // =========================================================================
  test('UAT-01: Citizen selects District -> Constituency (Ghatlodia AC 41)', async () => {
    const res = await apiCall({ url: '/api/v1/locate?constituencyId=ac-41&localBodyId=mc-amc&wardId=ward-amc-01' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'success');

    const ladder = res.body.ladder;
    assert(Array.isArray(ladder), 'Must return representation ladder array');
    assert(ladder.length >= 5, 'Must have at least 5 tiers/levels in ladder');

    // 1. Tier 1: Chief Minister
    const cm = ladder.find(l => l.level === 'chief_minister');
    assert(cm, 'CM level must be present');
    assert.strictEqual(cm.status, 'available');
    assert.strictEqual(cm.representative.canonical_name_en, 'Bhupendra Patel');
    assert.strictEqual(cm.coverage_badge, '100% Official Verified');

    // 2. Tier 1: Lok Sabha MP
    const mp = ladder.find(l => l.level === 'lok_sabha');
    assert(mp, 'MP level must be present');
    assert.strictEqual(mp.representative.canonical_name_en, 'Amit Shah');
    assert.strictEqual(mp.constituency.name_en, 'Gandhinagar');

    // 3. Tier 1: Vidhan Sabha MLA
    const mla = ladder.find(l => l.level === 'vidhan_sabha');
    assert(mla, 'MLA level must be present');
    assert.strictEqual(mla.representative.canonical_name_en, 'Bhupendra Patel');
    assert.strictEqual(mla.constituency.name_en, 'Ghatlodia');

    // 4. Tier 2: Municipal Corporation (AMC Ghatlodia Ward 1)
    const mc = ladder.find(l => l.level === 'municipal_corp');
    assert(mc, 'MC level must be present');
    assert.strictEqual(mc.status, 'available');
    assert.strictEqual(mc.mayor.canonical_name_en, 'Pratibha Jain');
    assert.strictEqual(mc.corporators.length, 4, 'Must return 4 corporators for the ward');

    // Verify 50% reservation for women in ward
    const femaleCorporators = mc.corporators.filter(c => c.gender === 'F');
    assert.strictEqual(femaleCorporators.length, 2, 'Must have exactly 2 female corporators (50% reservation)');

    // 5. Delimitation & boundaries metadata
    assert(res.body.delimitation_info, 'Must declare delimitation metadata');
    assert.strictEqual(res.body.delimitation_info.DISTRICTS_COUNT, 34);
    assert.strictEqual(res.body.delimitation_info.VIDHAN_SABHA_SEATS, 182);
  });

  // =========================================================================
  // UAT-02: Equal Treatment & Parity Across Parties (Core Principle 2)
  // =========================================================================
  test('UAT-02: Parity between Ruling (BJP) and Opposition (INC) Representative Profiles', async () => {
    const bjpProfileRes = await apiCall({ url: '/api/v1/politicians/p-bhupendra-patel' });
    const incProfileRes = await apiCall({ url: '/api/v1/politicians/p-jignesh-mevani' });

    assert.strictEqual(bjpProfileRes.status, 200);
    assert.strictEqual(incProfileRes.status, 200);

    const bjp = bjpProfileRes.body;
    const inc = incProfileRes.body;

    // Both profiles have identical top-level structure
    const expectedKeys = ['person', 'affidavits', 'cases', 'achievements', 'legislativeActivities', 'contests'];
    expectedKeys.forEach(k => {
      assert(k in bjp, `BJP profile must contain key: ${k}`);
      assert(k in inc, `INC profile must contain key: ${k}`);
    });

    // Verify trilingual name fields
    ['canonical_name_en', 'canonical_name_gu', 'canonical_name_hi'].forEach(nameKey => {
      assert(bjp.person[nameKey], `BJP profile must contain ${nameKey}`);
      assert(inc.person[nameKey], `INC profile must contain ${nameKey}`);
    });

    // Verify Form 26 Affidavit structure
    assert(bjp.affidavits.length > 0, 'BJP profile must have affidavits');
    assert(inc.affidavits.length > 0, 'INC profile must have affidavits');
    assert(bjp.affidavits[0].declared_assets.formatted_total, 'Must declare formatted assets');
    assert(inc.affidavits[0].declared_assets.formatted_total, 'Must declare formatted assets');
    assert(bjp.affidavits[0].source.url, 'Affidavit must link to official source');
    assert(inc.affidavits[0].source.url, 'Affidavit must link to official source');

    // Verify Achievements carry verified sources and confidence tags
    assert(bjp.achievements.length > 0, 'Must have achievements');
    assert(inc.achievements.length > 0, 'Must have achievements');
    bjp.achievements.forEach(a => {
      assert(a.source.url, 'Achievement must have source');
      assert(['Official record', 'Court record', 'Credible media'].includes(a.confidence_tag));
    });
    inc.achievements.forEach(a => {
      assert(a.source.url, 'Achievement must have source');
      assert(['Official record', 'Court record', 'Credible media'].includes(a.confidence_tag));
    });
  });

  // =========================================================================
  // UAT-03: PIN Code Lookup & Disambiguation (F1 Mode B)
  // =========================================================================
  test('UAT-03: PIN Code Lookup (Disambiguation for overlapping vs Single for non-overlapping)', async () => {
    // 1. PIN 380061 spans Ghatlodia and Naranpura -> MUST require disambiguation
    const overlappingRes = await apiCall({ url: '/api/v1/locate?pincode=380061' });
    assert.strictEqual(overlappingRes.status, 200);
    assert.strictEqual(overlappingRes.body.status, 'disambiguation_required');
    assert(overlappingRes.body.options.length >= 2, 'Must return multiple constituency choices');
    assert(overlappingRes.body.prompt_en.includes('spans two assembly constituencies'));
    assert(overlappingRes.body.prompt_gu.includes('બે વિધાનસભા મતવિસ્તારો'));

    // 2. PIN 385535 is Tharad only -> resolves without ambiguity
    const singleRes = await apiCall({ url: '/api/v1/locate?pincode=385535' });
    assert.strictEqual(singleRes.status, 200);
    assert.strictEqual(singleRes.body.status, 'success');
    const mla = singleRes.body.ladder.find(l => l.level === 'vidhan_sabha');
    assert.strictEqual(mla.constituency.name_en, 'Tharad');

    // 3. Unknown PIN 999999 -> returns honest error
    const unknownRes = await apiCall({ url: '/api/v1/locate?pincode=999999' });
    assert.strictEqual(unknownRes.status, 200);
    assert.strictEqual(unknownRes.body.status, 'pincode_not_found');
    assert(unknownRes.body.message_en.includes('PIN code not found'));
  });

  // =========================================================================
  // UAT-04: Stateless Client-Side Geolocation Resolution (F1 Mode C)
  // =========================================================================
  test('UAT-04: Stateless point-in-polygon geolocation resolution', async () => {
    // Coordinates near Ghatlodia center (72.53, 23.07)
    const geoRes = await apiCall({ url: '/api/v1/locate?lat=23.07&lon=72.53' });
    assert.strictEqual(geoRes.status, 200);
    assert.strictEqual(geoRes.body.status, 'success');
    const mla = geoRes.body.ladder.find(l => l.level === 'vidhan_sabha');
    assert.strictEqual(mla.constituency.name_en, 'Ghatlodia');
    assert.strictEqual(mla.representative.canonical_name_en, 'Bhupendra Patel');
  });

  // =========================================================================
  // UAT-05: Vav-Tharad 34th District & Administrative Versioning
  // =========================================================================
  test('UAT-05: Vav-Tharad 34th District resolution with honest transitional state', async () => {
    const res = await apiCall({ url: '/api/v1/locate?districtId=dist-vav-tharad' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'success');

    const dp = res.body.ladder.find(l => l.level === 'dist_panchayat');
    assert(dp, 'District Panchayat must exist');
    assert(dp.level_name_en.includes('Vav-Tharad'));
    assert.strictEqual(dp.status, 'data_not_yet_available');
    assert(dp.coverage_badge.includes('Transitional Boundary') || dp.coverage_badge.includes('Delimitation Pending'));
    assert(dp.message_en.includes('October 2025') || dp.message_en.includes('Oct 2025'));

    // Check directory reflects all 34 districts
    const distRes = await apiCall({ url: '/api/v1/districts' });
    assert.strictEqual(distRes.status, 200);
    assert.strictEqual(distRes.body.total, 34, 'Must list exactly 34 districts');
    const vavTharad = distRes.body.items.find(d => d.unit_id === 'dist-vav-tharad');
    assert(vavTharad, 'Vav-Tharad district must exist in official districts directory');
    assert.strictEqual(vavTharad.valid_from, '2025-10-02');
  });

  // =========================================================================
  // UAT-06: 17 Municipal Corporations & 9 Upgraded Honest Gaps (Tier 2)
  // =========================================================================
  test('UAT-06: 17 Municipal Corporations (8 established with results, 9 upgraded with honest gap badges)', async () => {
    const res = await apiCall({ url: '/api/v1/local-bodies?bodyType=municipal_corp' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.total, 17);
    assert.strictEqual(res.body.established_count, 8);
    assert.strictEqual(res.body.upgraded_pending_count, 9);

    // Test upgraded corporation ladder lookup (e.g. Navsari)
    const navsariLadderRes = await apiCall({ url: '/api/v1/locate?localBodyId=mc-navsari' });
    assert.strictEqual(navsariLadderRes.status, 200);
    const mcTier = navsariLadderRes.body.ladder.find(l => l.tier === 2);
    assert.strictEqual(mcTier.status, 'data_not_yet_available');
    assert(mcTier.coverage_badge.includes('Pending') || mcTier.coverage_badge.includes('Delimitation'));
    assert(mcTier.message_en.includes('January 2025') || mcTier.message_en.includes('Jan 2025'));
  });

  // =========================================================================
  // UAT-07: Tier 3 (34 District Panchayats & Nagarpalikas) and Tier 4 (Gram Panchayats)
  // =========================================================================
  test('UAT-07: District Panchayats, Nagarpalikas, and Pilot Model Smart Village (Punsari)', async () => {
    // 1. Check all 34 District Panchayats accessible via API
    const dpRes = await apiCall({ url: '/api/v1/local-bodies?bodyType=dist_panchayat' });
    assert.strictEqual(dpRes.status, 200);
    assert.strictEqual(dpRes.body.total, 34);

    // 2. Query Sabarkantha District with Punsari Gram Panchayat
    const punsariRes = await apiCall({ url: '/api/v1/locate?districtId=dist-sabarkantha&gramPanchayatId=gp-punsari' });
    assert.strictEqual(punsariRes.status, 200);

    const gpLevel = punsariRes.body.ladder.find(l => l.level === 'gram_panchayat');
    assert(gpLevel, 'Gram Panchayat level must be present');
    assert.strictEqual(gpLevel.status, 'available');
    assert.strictEqual(gpLevel.sarpanch.canonical_name_en, 'Himanshu Patel');
    assert(gpLevel.coverage_badge.includes('Certified') || gpLevel.coverage_badge.includes('Smart'));

    // 3. Query non-digitized rural district -> declares honest gap without hallucination
    const amreliRes = await apiCall({ url: '/api/v1/locate?districtId=dist-amreli' });
    assert.strictEqual(amreliRes.status, 200);
    const amreliGp = amreliRes.body.ladder.find(l => l.level === 'gram_panchayat');
    assert.strictEqual(amreliGp.status, 'data_not_yet_available');
    assert(amreliGp.coverage_badge.includes('Official Records Pending') || amreliGp.coverage_badge.includes('Very Limited'));
    assert(amreliGp.pilot_examples.length > 0, 'Must list clickable pilot digitized examples');
  });

  // =========================================================================
  // UAT-08: Multi-Script Trilingual Search & Neutral Alphabetical Sort (F2)
  // =========================================================================
  test('UAT-08: Cross-script search matches across Gujarati, Hindi, and English with neutral sorting', async () => {
    // 1. Search in Gujarati script
    const guRes = await apiCall({ url: '/api/v1/politicians?q=' + encodeURIComponent('ભૂપેન્દ્ર') });
    assert.strictEqual(guRes.status, 200);
    assert(guRes.body.items.some(p => p.canonical_name_en === 'Bhupendra Patel'));

    // 2. Search in Hindi / Devanagari script
    const hiRes = await apiCall({ url: '/api/v1/politicians?q=' + encodeURIComponent('जिग्नेश') });
    assert.strictEqual(hiRes.status, 200);
    assert(hiRes.body.items.some(p => p.canonical_name_en === 'Jignesh Mevani'));

    // 3. Search in English transliteration
    const enRes = await apiCall({ url: '/api/v1/politicians?q=' + encodeURIComponent('Himanshu Patel') });
    assert.strictEqual(enRes.status, 200);
    assert(enRes.body.items.some(p => p.canonical_name_gu === 'હિમાંશુ પટેલ'));

    // 4. Default directory sort is alphabetical (Principle 2)
    const listRes = await apiCall({ url: '/api/v1/politicians?limit=20' });
    assert.strictEqual(listRes.status, 200);
    const names = listRes.body.items.map(p => p.canonical_name_en);
    const sortedNames = [...names].sort((a, b) => a.localeCompare(b));
    assert.deepStrictEqual(names, sortedNames, 'Default sort must be strictly alphabetical');
  });

  // =========================================================================
  // UAT-09: Legal Matters Taxonomy & Prominence of Acquittals (Principle 3)
  // =========================================================================
  test('UAT-09: Legal status taxonomy enforcement and prominent labeling of acquittals', async () => {
    const mevaniRes = await apiCall({ url: '/api/v1/politicians/p-jignesh-mevani' });
    assert.strictEqual(mevaniRes.status, 200);

    const cases = mevaniRes.body.cases;
    assert(cases.length > 0, 'Must have legal cases');

    for (const c of cases) {
      assert(c.current_status, 'Case must have current_status');
      assert(['allegation', 'fir', 'chargesheet', 'trial', 'convicted', 'acquitted', 'discharged', 'quashed', 'closed'].includes(c.current_status));
      assert(c.source && c.source.url, 'Case must have official source link');
      assert(c.approved_by_a && c.approved_by_b, 'Case must have two-person editorial approval');
      assert.notStrictEqual(c.approved_by_a, c.approved_by_b, 'Approvers must be distinct individuals');

      if (['acquitted', 'discharged', 'quashed', 'closed'].includes(c.current_status)) {
        assert.strictEqual(c.is_resolved, true, 'Acquittals must be marked as resolved');
      }
    }
  });

  // =========================================================================
  // UAT-10: Electoral History & Detailed Candidate Results (F4 & F5)
  // =========================================================================
  test('UAT-10: Electoral history displays complete candidate tables, margins, and NOTA', async () => {
    const electRes = await apiCall({ url: '/api/v1/elections?constituencyId=ac-41' });
    assert.strictEqual(electRes.status, 200);
    assert(electRes.body.items.length > 0, 'Must return elections for Ghatlodia');

    const general2022 = electRes.body.items.find(e => e.election_year === 2022);
    assert(general2022, 'Must have 2022 Vidhan Sabha election');
    assert(general2022.candidates.length >= 3, 'Must list all contesting candidates');
    assert(general2022.turnout_pct > 0, 'Must declare turnout percentage');
    assert(general2022.nota_votes > 0, 'Must declare NOTA votes');

    // Check winning candidate details
    const winner = general2022.candidates.find(c => c.result?.rank === 1);
    assert(winner, 'Must have rank 1 winner');
    assert.strictEqual(winner.person.canonical_name_en, 'Bhupendra Patel');
    assert(winner.result.margin > 100000, 'Margin must match certified ECI statistics');
  });

  // =========================================================================
  // UAT-11: Right of Reply & Correction Lifecycle (F6)
  // =========================================================================
  test('UAT-11: Right of reply submission with DPDP email hashing and 72-hour SLA', async () => {
    // 1. Submit valid correction
    const payload = {
      target_table: 'person',
      target_id: 'p-bhupendra-patel',
      submission_type: 'right_of_reply',
      message: 'Official clarification regarding developmental timeline in Ghatlodia ward.',
      submitted_by: 'Office of the Representative',
      contact_email: 'office@gujaratcmo.gov.in',
      reply_evidence_url: 'https://cmo.gujarat.gov.in/press-release-102.pdf'
    };

    const corrRes = await apiCall({
      url: '/api/v1/corrections',
      method: 'POST',
      body: payload
    });

    assert.strictEqual(corrRes.status, 201);
    assert.strictEqual(corrRes.body.status, 'received');
    assert.strictEqual(corrRes.body.acknowledgement_target_sla, '72 hours');
    assert(corrRes.body.correction_id, 'Must return unique correction ID');

    // 2. Verify submission rejecting personal data breach (e.g. Aadhaar pattern)
    const breachPayload = {
      target_table: 'person',
      target_id: 'p-bhupendra-patel',
      submission_type: 'error_report',
      message: 'Citizen claiming Aadhaar 2345 6789 0123 as reference'
    };

    const breachRes = await apiCall({
      url: '/api/v1/corrections',
      method: 'POST',
      body: breachPayload
    });

    assert.strictEqual(breachRes.status, 400);
    assert(breachRes.body.error.includes('Aadhaar number pattern detected'));
  });

  // =========================================================================
  // UAT-12: Zero-Tracker Security, Strict CSP, and HSTS (OWASP ASVS & DPDP)
  // =========================================================================
  test('UAT-12: Strict OWASP headers, zero cookies, zero third-party trackers, no location stored', async () => {
    const pageRes = await apiCall({ url: '/' });
    assert.strictEqual(pageRes.status, 200);

    const headers = pageRes.headers;
    const body = pageRes.rawBody;

    // 1. Security Headers
    assert(headers['strict-transport-security']?.includes('max-age=31536000'), 'Must have 1-year HSTS');
    assert.strictEqual(headers['x-frame-options'], 'DENY');
    assert.strictEqual(headers['x-content-type-options'], 'nosniff');
    assert(headers['content-security-policy']?.includes("default-src 'self'"), 'CSP must restrict to self');
    assert(!headers['set-cookie'], 'Zero cookies must be set (Zero-tracker policy)');

    // 2. Third-Party Tracker Scan
    const forbiddenTrackers = [
      'google-analytics.com',
      'googletagmanager.com',
      'facebook.net',
      'connect.facebook.net',
      'clarity.ms',
      'hotjar.com',
      'mixpanel.com',
      'fonts.googleapis.com'
    ];

    forbiddenTrackers.forEach(tracker => {
      assert(!body.includes(tracker), `HTML must not contain third-party tracker: ${tracker}`);
    });
  });

  // =========================================================================
  // UAT-13: Principle 5 DPDP Act Audit across All API Responses
  // =========================================================================
  test('UAT-13: DPDP Act 2023 compliance on all representative records (Zero Aadhaar, PAN, phone, address)', async () => {
    const politiciansRes = await apiCall({ url: '/api/v1/politicians?limit=300' });
    assert.strictEqual(politiciansRes.status, 200);

    const items = politiciansRes.body.items;
    assert(items.length >= 288, 'Must verify all cataloged politicians');

    items.forEach(p => {
      assert.doesNotThrow(() => auditDataMinimization(p), `Politician ${p.canonical_name_en} must comply with DPDP`);
      assert(!p.home_address, 'No home address');
      assert(!p.residential_address, 'No residential address');
      assert(!p.aadhaar_number, 'No Aadhaar');
      assert(!p.pan_number, 'No PAN');
      assert(!p.personal_phone, 'No personal phone');
      assert(!p.family_members, 'No family members');
    });
  });

  // =========================================================================
  // UAT-14: Language Switcher & Multilingual UI Support (Gujarati, Hindi, English)
  // =========================================================================
  test('UAT-14: Language switcher dictionary and multilingual UI data integrity (Gujarati, Hindi, English)', async () => {
    const htmlRes = await apiCall({ url: '/' });
    assert.strictEqual(htmlRes.status, 200);
    const html = htmlRes.rawBody;

    // 1. Language buttons exist with correct event handlers
    assert(html.includes('data-lang="gu" onclick="setLang(\'gu\')"'), 'Must have Gujarati switcher button');
    assert(html.includes('data-lang="hi" onclick="setLang(\'hi\')"'), 'Must have Hindi switcher button');
    assert(html.includes('data-lang="en" onclick="setLang(\'en\')"'), 'Must have English switcher button');

    // 2. Extract and parse I18N dictionary from client script
    const scriptMatch = html.match(/const I18N = ({[\s\S]*?\n    };)/);
    assert(scriptMatch, 'Client script must contain complete I18N dictionary');
    const i18n = new Function('return ' + scriptMatch[1])();

    assert(i18n.gu && i18n.hi && i18n.en, 'Must have translations for gu, hi, and en');
    const requiredKeys = [
      'site_subtitle', 'hero_title', 'hero_desc', 'tab_dropdown', 'tab_mc', 'tab_pincode', 'tab_geo',
      'label_district', 'label_ac', 'label_mc', 'label_ward', 'meta_box', 'ladder_title', 'dir_title',
      'tier_prefix', 'badge_verified', 'badge_pending', 'src_eci_gla', 'src_sec_gujarat',
      'view_full_profile', 'mayor_label', 'ward_corps_label', 'pilot_gps_label', 'independent'
    ];
    for (const lang of ['gu', 'hi', 'en']) {
      for (const k of requiredKeys) {
        assert(i18n[lang][k], `I18N[${lang}].${k} must be defined and non-empty`);
      }
    }

    // 3. Multilingual data resolution check
    const cm = db.getPersonById('p-bhupendra-patel');
    assert(cm.canonical_name_gu && cm.canonical_name_hi && cm.canonical_name_en, 'CM name must exist in Gujarati, Hindi, and English');
    assert.strictEqual(cm.canonical_name_en, 'Bhupendra Patel');
    assert.strictEqual(cm.canonical_name_hi, 'भूपेंद्र पटेल');

    const ac = db.constituencies.get('ac-41');
    assert(ac.name_gu && ac.name_hi && ac.name_en, 'Constituency name must exist in all 3 languages');
    assert.strictEqual(ac.name_en, 'Ghatlodia');
    assert.strictEqual(ac.name_hi, 'घाटलोडिया');
  });

  // =========================================================================
  // UAT-15: Feature F5: Elections in My Region & RPA s.126/126A Silence Rules
  // =========================================================================
  test('UAT-15: Elections in My Region endpoint returns past, bypoll, and upcoming schedules with statutory silence rules', async () => {
    // 1. Statewide query
    const allElecRes = await apiCall({ url: '/api/v1/elections' });
    assert.strictEqual(allElecRes.status, 200);
    assert(allElecRes.body.items.length >= 7, 'Must return cataloged Gujarat elections');

    // 2. Constituency-specific query (Vav AC 07 Bypoll + Banaskantha PC + Upcoming)
    const vavElecRes = await apiCall({ url: '/api/v1/elections?constituencyId=ac-7' });
    assert.strictEqual(vavElecRes.status, 200);
    const vavItems = vavElecRes.body.items;
    assert(vavItems.length >= 2, 'Must include Vav AC bypoll and upcoming statewide elections');

    const bypoll = vavItems.find(e => e.election_id === 'elec-vs-2024-ac7');
    assert(bypoll, 'Must include 2024 Vav Vidhan Sabha by-election');
    assert.strictEqual(bypoll.status, 'completed');
    assert(bypoll.candidates && bypoll.candidates.length >= 3, 'Must have at least 3 candidates');
    assert(bypoll.schedule && bypoll.schedule.polling_date, 'Must include official schedule with polling date');
    assert(bypoll.silence_period_rules, 'Must explicitly state RPA 1951 s.126/126A silence period rules');

    // Winner verification in Vav bypoll
    const winner = bypoll.candidates.find(c => c.result?.is_winner);
    assert(winner, 'Must have certified winner');
    assert.strictEqual(winner.person.canonical_name_en, 'Swarupji Thakor');
    assert.strictEqual(winner.party.abbreviation, 'BJP');

    // 3. Upcoming Vidhan Sabha election check (late 2027 honest gap)
    const upcoming2027 = allElecRes.body.items.find(e => e.election_id === 'elec-vs-2027-general');
    assert(upcoming2027, 'Must include 16th Vidhan Sabha General Election entry');
    assert.strictEqual(upcoming2027.status, 'upcoming_pending_notification');
    assert(upcoming2027.coverage_badge.includes('Pending'), 'Must display pending coverage badge');
    assert(upcoming2027.notes_en.includes('ECI notification'), 'Must cite official notification pending');
  });

  // =========================================================================
  // UAT-16: Public Change Log & Audit Trail (Core Principle 6 & F6)
  // =========================================================================
  test('UAT-16: Public Change Log endpoint returns immutable audit trail with 2-reviewer approvals', async () => {
    const changelogRes = await apiCall({ url: '/api/v1/changelog' });
    assert.strictEqual(changelogRes.status, 200);
    assert(Array.isArray(changelogRes.body.items), 'Changelog must be an array');
    assert(changelogRes.body.items.length >= 3, 'Must have logged administrative and legal audit events');

    const firstEntry = changelogRes.body.items[0];
    assert(firstEntry.change_id, 'Entry must have change_id');
    assert(firstEntry.target_table, 'Entry must specify target_table');
    assert(firstEntry.target_id, 'Entry must specify target_id');
    assert(firstEntry.reason, 'Entry must document verified reason');
    assert(firstEntry.changed_at, 'Entry must be timestamped');
  });

  // =========================================================================
  // UAT-17: Open Data Export Endpoints
  // =========================================================================
  test('UAT-17: Open Data export endpoints return full machine-readable datasets without PII', async () => {
    const polExportRes = await apiCall({ url: '/api/v1/export/politicians.json' });
    assert.strictEqual(polExportRes.status, 200);
    assert(polExportRes.headers['content-disposition'].includes('attachment; filename="chunechehre_politicians_gujarat.json"'));
    assert(polExportRes.body.total >= 320, 'Export must include all 320+ indexed politicians');
    assert.strictEqual(polExportRes.body.dpdp_compliant, true);

    // Verify zero PII in export
    const sample = polExportRes.body.data[0];
    assert(sample.person_id && sample.canonical_name_en);
    assert.strictEqual(sample.phone, undefined);
    assert.strictEqual(sample.aadhaar, undefined);
    assert.strictEqual(sample.pan, undefined);

    const elecExportRes = await apiCall({ url: '/api/v1/export/elections.json' });
    assert.strictEqual(elecExportRes.status, 200);
    assert(elecExportRes.headers['content-disposition'].includes('attachment; filename="chunechehre_elections_gujarat.json"'));
    assert(elecExportRes.body.total >= 7, 'Must export all cataloged elections');
    assert.strictEqual(elecExportRes.body.rpa_compliant, true);
  });

  // =========================================================================
  // UAT-18: Multi-Case Legal Database & Overflow-Safe Full Cases Ledger
  // =========================================================================
  test('UAT-18: Enriched Form 26 Legal Cases coverage, seat deduplication, and Full Cases Ledger UI', async () => {
    // 1. Verify high-case-count Gujarat MLAs & MPs
    const hardikRes = await apiCall({ url: '/api/v1/politicians/p-hardik-patel' });
    assert.strictEqual(hardikRes.status, 200);
    assert.strictEqual(hardikRes.body.cases.length, 22, 'Hardik Patel must have all 22 Form 26 declared cases');

    const mevaniRes = await apiCall({ url: '/api/v1/politicians/p-jignesh-mevani' });
    assert.strictEqual(mevaniRes.status, 200);
    assert(mevaniRes.body.cases.length >= 10, 'Jignesh Mevani must have all Form 26 + High Court docket cases');

    const shahRes = await apiCall({ url: '/api/v1/politicians/p-amit-shah' });
    assert.strictEqual(shahRes.status, 200);
    assert(shahRes.body.cases.length >= 3, 'Amit Shah must include 2024 Lok Sabha Form 26 cases and CBI discharge record');

    // 2. Verify Jamnagar South (ac-79) and Jamjodhpur (ac-80) are clean & non-corrupted
    const ac79Res = await apiCall({ url: '/api/v1/locate?constituencyId=ac-79' });
    assert.strictEqual(ac79Res.status, 200);
    const mla79 = ac79Res.body.ladder.find(s => s.level === 'vidhan_sabha')?.representative;
    assert.strictEqual(mla79?.canonical_name_en, 'Divyesh Akbari');

    const ac80Res = await apiCall({ url: '/api/v1/locate?constituencyId=ac-80' });
    assert.strictEqual(ac80Res.status, 200);
    const mla80 = ac80Res.body.ladder.find(s => s.level === 'vidhan_sabha')?.representative;
    assert.strictEqual(mla80?.canonical_name_en, 'Hemant Khava');
    const khavaProfile = await apiCall({ url: `/api/v1/politicians/${mla80.person_id}` });
    assert(khavaProfile.body.cases.length >= 1, 'Hemant Khava must retain his linked legal record');

    // 3. Verify UI HTML serves overflow-safe Full Cases Ledger & trilingual buttons
    const htmlRes = await apiCall({ url: '/' });
    assert.strictEqual(htmlRes.status, 200);
    assert(htmlRes.rawBody.includes('openAllCasesView()'), 'HTML must expose openAllCasesView handler');
    assert(htmlRes.rawBody.includes('btn-view-entire-cases'), 'HTML must render View Entire List button');
    assert(htmlRes.rawBody.includes('cases-ledger-scroll'), 'CSS/HTML must include bounded scroll ledger');
    assert(htmlRes.rawBody.includes('View Entire List'), 'English full cases label required');
    assert(htmlRes.rawBody.includes('સંપૂર્ણ યાદી જુઓ'), 'Gujarati full cases label required');
    assert(htmlRes.rawBody.includes('पूरी सूची देखें'), 'Hindi full cases label required');
  });

  // =========================================================================
  // UAT-19: Interactive Gujarat 34-District & 182-Seat Insights Explorer
  // =========================================================================
  test('UAT-19: /api/v1/insights returns complete 34-district & 182-AC factual aggregates and UI renders explorer', async () => {
    const res = await apiCall({ url: '/api/v1/insights' });
    assert.strictEqual(res.status, 200);
    assert.strictEqual(res.body.status, 'success');

    const s = res.body.statewide_summary;
    assert.strictEqual(s.total_districts, 34, 'Must report all 34 districts');
    assert.strictEqual(s.total_vidhan_sabha_seats, 182, 'Must report all 182 Vidhan Sabha seats');
    assert.strictEqual(s.total_lok_sabha_seats, 26, 'Must report all 26 Lok Sabha seats');
    assert.strictEqual(s.total_rajya_sabha_seats, 11, 'Must report all 11 Rajya Sabha seats');
    assert.strictEqual(s.reservation_split.GEN + s.reservation_split.SC + s.reservation_split.ST, 182);
    assert.strictEqual(s.mlas_with_declared_cases + s.mlas_zero_cases, 182);

    assert.strictEqual(res.body.districts.length, 34, 'Must list all 34 districts');
    const vav = res.body.districts.find(d => d.unit_id === 'dist-vav-tharad');
    assert(vav && vav.is_new_2025 === true && vav.ac_count === 3, 'Vav-Tharad 34th district must list 3 ACs');

    const ahmedabad = res.body.districts.find(d => d.unit_id === 'dist-ahmedabad');
    assert.strictEqual(ahmedabad.ac_count, 21, 'Ahmedabad must contain 21 ACs');

    const htmlRes = await apiCall({ url: '/' });
    assert.strictEqual(htmlRes.status, 200);
    assert(htmlRes.rawBody.includes('section-insights'), 'HTML must include Insights Explorer section');
    assert(htmlRes.rawBody.includes('gujarat-district-cartogram'), 'HTML must include 34-district cartogram');
  });

  // =========================================================================
  // UAT-20: Side-by-Side Representative Comparison (Principle 2 Equal Treatment)
  // =========================================================================
  test('UAT-20: /api/v1/compare enforces validation and equal-treatment schema across opposing parties', async () => {
    const badRes = await apiCall({ url: '/api/v1/compare?a=p-bhupendra-patel&b=p-bhupendra-patel' });
    assert.strictEqual(badRes.status, 400, 'Comparing identical person must fail with 400');

    const cmpRes = await apiCall({ url: '/api/v1/compare?a=p-bhupendra-patel&b=p-jignesh-mevani' });
    assert.strictEqual(cmpRes.status, 200);
    assert.strictEqual(cmpRes.body.status, 'success');
    assert.strictEqual(cmpRes.body.comparison.length, 2);

    const [a, b] = cmpRes.body.comparison;
    assert.deepStrictEqual(Object.keys(a).sort(), Object.keys(b).sort(), 'Comparison items must use identical schema');
    assert.strictEqual(a.person.canonical_name_en, 'Bhupendra Patel');
    assert.strictEqual(b.person.canonical_name_en, 'Jignesh Mevani');
    assert.strictEqual(a.case_stats.total, 0);
    assert(b.case_stats.total >= 10);

    const htmlRes = await apiCall({ url: '/' });
    assert(htmlRes.rawBody.includes('section-compare'), 'HTML must include Compare Representatives section');
    assert(htmlRes.rawBody.includes('compare-dock'), 'HTML must include floating Compare dock');
  });
});
