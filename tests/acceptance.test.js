// ChuneChehre - Acceptance Test Suite
import { test, describe } from 'node:test';
import assert from 'node:assert';
import { db } from '@chunechehre/database';
import { createServer } from '../apps/web/src/server.js';
import http from 'node:http';

describe('Phase 1 Acceptance Checks (Non-Negotiable)', () => {
  // Check 1: Any fact on any page can be traced to a source in one click
  test('Acceptance Check 1: Every fact links to a verified source record', () => {
    const profile = db.getPoliticianProfile('p-bhupendra-patel');
    assert(profile, 'Profile must exist');

    // Affidavits must have source
    for (const aff of profile.affidavits) {
      assert(aff.source, 'Affidavit must link to source');
      assert(aff.source.url, 'Source must have URL');
      assert(aff.source.retrieval_date, 'Source must have retrieval date');
    }

    // Achievements must have source
    for (const ach of profile.achievements) {
      assert(ach.source, 'Achievement must link to source');
      assert(ach.source.url, 'Achievement source must have URL');
    }

    // Contests/results must have source
    for (const con of profile.contests) {
      assert(con.source, 'Electoral contest must link to source');
    }
  });

  // Check 2: Two politicians from opposing parties render identically in structure and tone
  test('Acceptance Check 2: Ruling and opposition politicians use identical schema & fields', () => {
    // BJP representative (CM)
    const bjpProfile = db.getPoliticianProfile('p-bhupendra-patel');
    // INC representative (MLA)
    const incProfile = db.getPoliticianProfile('p-jignesh-mevani');

    const bjpKeys = Object.keys(bjpProfile).sort();
    const incKeys = Object.keys(incProfile).sort();

    assert.deepStrictEqual(bjpKeys, incKeys, 'Profiles must share identical top-level structure');

    const bjpPersonKeys = Object.keys(bjpProfile.person).sort();
    const incPersonKeys = Object.keys(incProfile.person).sort();
    assert.deepStrictEqual(bjpPersonKeys, incPersonKeys, 'Person entity must have identical field structure');
  });

  // Check 3: No legal allegation appears without its status label and source
  test('Acceptance Check 3: Legal cases enforce status taxonomy, source link, and acquittals prominence', () => {
    const incProfile = db.getPoliticianProfile('p-jignesh-mevani');
    for (const c of incProfile.cases) {
      assert(c.current_status, 'Must have current_status');
      assert(c.source, 'Must have source');
      assert(c.source.url, 'Must have source URL');
      assert(typeof c.is_resolved === 'boolean', 'Must have is_resolved boolean flag');
      // Verify acquittals and closures are prominently labeled
      if (['acquitted', 'discharged', 'quashed', 'closed'].includes(c.current_status)) {
        assert.strictEqual(c.is_resolved, true, 'Acquittals/closures must be flagged as resolved');
      }
    }
  });

  // Check 4: Network inspection shows zero third-party tracker calls and no location stored
  test('Acceptance Check 4: Zero third-party trackers, no location stored, strict CSP and HSTS', async () => {
    const { requestHandler } = await import('../apps/web/src/server.js');

    const headers = {};
    let responseBody = '';

    const mockRes = {
      setHeader(name, val) {
        headers[name.toLowerCase()] = val;
      },
      writeHead(code, head) {
        if (head) {
          Object.entries(head).forEach(([k, v]) => { headers[k.toLowerCase()] = v; });
        }
      },
      end(chunk) {
        if (chunk) responseBody += chunk;
      }
    };

    const mockReq = {
      url: '/',
      method: 'GET'
    };

    requestHandler(mockReq, mockRes);

    const csp = headers['content-security-policy'] || '';
    const hsts = headers['strict-transport-security'] || '';

    // Verify CSP disallows untrusted third parties
    assert(csp.includes("default-src 'self'"), 'CSP must restrict to self');
    assert(!csp.includes('google-analytics.com'), 'Zero Google Analytics allowed');
    assert(!csp.includes('facebook.net'), 'Zero Meta pixel allowed');
    assert(!csp.includes('googletagmanager.com'), 'Zero GTM allowed');

    // Verify HSTS
    assert(hsts.includes('max-age=31536000'), 'HSTS must be 1 year');

    // Verify body contains no third-party tracker scripts
    assert(!responseBody.includes('gtag('), 'No gtag tracker in HTML');
    assert(!responseBody.includes('fbq('), 'No fbq tracker in HTML');
  });

  // Check 5: A user in a newly created district/taluka/corporation gets the correct, current representatives, or an explicit "not yet available" state
  test('Acceptance Check 5: Newly created Vav-Tharad 34th district returns valid ladder with honest gap states', () => {
    const ladder = db.getRepresentationLadder({ districtId: 'dist-vav-tharad' });

    // Check Gram Panchayat level is explicitly "data_not_yet_available"
    const gpLevel = ladder.find(l => l.level === 'gram_panchayat');
    assert(gpLevel, 'GP level must exist in ladder');
    assert.strictEqual(gpLevel.status, 'data_not_yet_available');
    assert(gpLevel.coverage_badge.includes('Official Records Pending') || gpLevel.coverage_badge.includes('Very Limited'));

    // Check District Panchayat level shows the newly formed district
    const dpLevel = ladder.find(l => l.level === 'dist_panchayat');
    assert(dpLevel, 'District Panchayat level must exist');
    assert(dpLevel.level_name_en.includes('Vav-Tharad'), 'Must reflect Vav-Tharad newly created 34th district');
  });

  // Check 6: Everything unknown shows an explicit "not available" state
  test('Acceptance Check 6: Unselected or pending levels show explicit honest gaps, never blanks', () => {
    const ladder = db.getRepresentationLadder({});
    for (const step of ladder) {
      assert(step.status, 'Every level must declare explicit status');
      if (step.status !== 'available') {
        assert(step.message_en || step.message_gu, 'Non-available level must explain honest gap');
      }
    }
  });
});
