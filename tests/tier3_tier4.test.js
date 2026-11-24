// ChuneChehre - Tier 3 (Panchayats & Municipalities) & Tier 4 (Gram Panchayats) Tests
import { test, describe } from 'node:test';
import assert from 'node:assert';
import { db } from '@chunechehre/database';
import { MultiScriptSearchEngine } from '@chunechehre/search';
import { auditDataMinimization } from '@chunechehre/core';
import { requestHandler } from '../apps/web/src/server.js';

describe('Phase 3: Tier 3 (Panchayats & Municipalities) & Tier 4 (Gram Panchayats)', () => {
  // Test 1: Exactly 34 District Panchayats
  test('Gujarat Context: Exactly 34 District Panchayats cataloged (33 established, 1 transitional)', () => {
    const dps = db.listLocalBodies({ bodyType: 'dist_panchayat' });
    assert.strictEqual(dps.length, 34, 'Gujarat must have exactly 34 District Panchayats (1 per district)');

    const established = dps.filter(d => d.status === 'established');
    const transitional = dps.filter(d => d.status === 'transitional_bifurcation');

    assert.strictEqual(established.length, 33, 'Must have 33 established District Panchayats');
    assert.strictEqual(transitional.length, 1, 'Must have 1 transitional District Panchayat (Vav-Tharad)');

    // Verify Vav-Tharad transitional district panchayat
    const vavTharad = dps.find(d => d.local_body_id === 'dp-vav-tharad');
    assert(vavTharad, 'Vav-Tharad District Panchayat must exist');
    assert(vavTharad.coverage_badge.includes('Transitional Boundary') || vavTharad.coverage_badge.includes('Delimitation Pending'));
    assert(vavTharad.notes.includes('2025'), 'Notes must cite October 2025 bifurcation gazette');
  });

  // Test 2: District Panchayat Pramukhs have 50% women reservation and verified source links
  test('District Panchayats: Pramukhs verified with official source and women representation', () => {
    const dps = db.listLocalBodies({ bodyType: 'dist_panchayat', status: 'established' });
    assert(dps.length >= 33);

    let femalePramukhCount = 0;
    for (const dp of dps) {
      assert(dp.pramukh_name_en, `District Panchayat ${dp.name_en} must have a Pramukh`);
      assert(dp.source_id, `District Panchayat ${dp.name_en} must link to official source`);

      const person = db.listPeople({ limit: 1000 }).items.find(p => p.canonical_name_en === dp.pramukh_name_en);
      assert(person, `Pramukh ${dp.pramukh_name_en} must be indexed in people directory`);
      if (person.gender === 'F') femalePramukhCount++;
    }

    // Verify substantial women representation among district panchayat heads
    assert(femalePramukhCount >= 10, 'Must have substantial women representation among District Panchayat Pramukhs');
  });

  // Test 3: Representative Municipalities (Nagarpalikas)
  test('Tier 3 Urban Governance: Catalog of Nagarpalikas with Presidents and seats', () => {
    const munis = db.listLocalBodies({ bodyType: 'municipality' });
    assert(munis.length >= 10, 'Must have cataloged representative municipalities');

    const dholka = munis.find(m => m.local_body_id === 'muni-dholka');
    assert(dholka, 'Dholka Nagarpalika must exist');
    assert.strictEqual(dholka.president_name_en, 'Jayeshbhai Shah');
    assert.strictEqual(dholka.coverage_badge, '100% SEC Gujarat Verified');
    assert(dholka.total_seats > 0);
  });

  // Test 4: Representative Taluka Panchayats
  test('Tier 3 Rural Governance: Representative Taluka Panchayats with Pramukhs', () => {
    const tps = db.listLocalBodies({ bodyType: 'taluka_panchayat' });
    assert(tps.length >= 5, 'Must have cataloged representative Taluka Panchayats');

    const tpVav = tps.find(t => t.local_body_id === 'tp-vav');
    assert(tpVav, 'Vav Taluka Panchayat must exist');
    assert.strictEqual(tpVav.pramukh_name_en, 'Chetanbhai Thakor');
  });

  // Test 5: Tier 4 Pilot Model Smart Gram Panchayats
  test('Tier 4 Gram Panchayats: Award-winning Punsari model smart village verified', () => {
    const gps = db.listLocalBodies({ bodyType: 'gram_panchayat' });
    assert(gps.length >= 4, 'Must have digitized pilot Gram Panchayats');

    const punsari = gps.find(g => g.local_body_id === 'gp-punsari');
    assert(punsari, 'Punsari Gram Panchayat must exist');
    assert.strictEqual(punsari.sarpanch_name_en, 'Himanshu Patel');
    assert(punsari.coverage_badge.includes('Certified') || punsari.coverage_badge.includes('Smart'));
    assert(punsari.total_wards >= 10);
  });

  // Test 6: Tier 4 Honest Gap Handling for Non-Digitized Gram Panchayats
  test('Core Principle 6: Non-digitized Gram Panchayats declare honest data gap without unofficial scraping', () => {
    // When queried for general district without explicit digitized GP
    const ladder = db.getRepresentationLadder({ districtId: 'dist-amreli' });
    const tier4 = ladder.find(l => l.tier === 4);

    assert(tier4, 'Tier 4 entry must exist');
    assert.strictEqual(tier4.status, 'data_not_yet_available');
    assert(tier4.coverage_badge.includes('Official Records Pending') || tier4.coverage_badge.includes('Very Limited'));
    assert(tier4.message_en, 'Must have English explanation');
    assert(tier4.message_gu, 'Must have Gujarati explanation');
    assert(tier4.message_hi, 'Must have Hindi explanation');
    assert(tier4.pilot_examples && tier4.pilot_examples.length > 0, 'Must provide pilot digitized examples');
  });

  // Test 7: Representation Ladder Returns Complete Multi-Tier Hierarchy
  test('Representation Ladder F1: Full stack returned for Sabarkantha / Punsari', () => {
    const ladder = db.getRepresentationLadder({
      districtId: 'dist-sabarkantha',
      gramPanchayatId: 'gp-punsari',
      constituencyId: 'ac-33' // Himatnagar
    });

    const tier4 = ladder.find(l => l.tier === 4);
    const tier3Tp = ladder.find(l => l.tier === 3 && l.level === 'taluka_panchayat');
    const tier3Dp = ladder.find(l => l.tier === 3 && l.level === 'dist_panchayat');
    const tier1Mla = ladder.find(l => l.tier === 1 && l.level === 'vidhan_sabha');
    const tier1Cm = ladder.find(l => l.tier === 1 && l.level === 'chief_minister');

    assert(tier4, 'Tier 4 Gram Panchayat must exist');
    assert.strictEqual(tier4.status, 'available');
    assert.strictEqual(tier4.sarpanch.canonical_name_en, 'Himanshu Patel');

    assert(tier3Dp, 'Tier 3 District Panchayat must exist');
    assert.strictEqual(tier3Dp.status, 'available');
    assert.strictEqual(tier3Dp.representative.canonical_name_en, 'Dhirubhai Patel');

    assert(tier1Mla, 'Tier 1 MLA must exist');
    assert.strictEqual(tier1Mla.status, 'available');

    assert(tier1Cm, 'Tier 1 CM must exist');
    assert.strictEqual(tier1Cm.status, 'available');
  });

  // Test 8: Multi-Script Search Finds Tier 3 & Tier 4 Representatives
  test('Multi-Script Search Engine: Finds District Pramukhs and Sarpanchs across Gujarati, Hindi, and English', () => {
    const engine = new MultiScriptSearchEngine(db);
    engine.buildIndex();

    // 1. Search Sarpanch Himanshu Patel in Gujarati
    const guSarpanchResults = engine.search('હિમાંશુ પટેલ');
    assert(guSarpanchResults.length > 0, 'Must find Himanshu Patel via Gujarati script');
    assert(guSarpanchResults.some(r => r.canonical_name_en === 'Himanshu Patel'));

    // 2. Search in English
    const enSarpanchResults = engine.search('Himanshu Patel');
    assert(enSarpanchResults.length > 0);
    assert(enSarpanchResults.some(r => r.canonical_name_gu === 'હિમાંશુ પટેલ'));

    // 3. Search District Pramukh Kanchanben Vaghela in Gujarati
    const guPramukhResults = engine.search('કંચનબેન વાઘેલા');
    assert(guPramukhResults.length > 0, 'Must find Kanchanben Vaghela in Gujarati');
    assert(guPramukhResults.some(r => r.canonical_name_en === 'Kanchanben Vaghela'));

    // 4. Search in English
    const enPramukhResults = engine.search('Kanchanben');
    assert(enPramukhResults.length > 0);
  });

  // Test 9: Principle 5 Privacy & Data Minimization across all Tier 3 & 4 additions
  test('Core Principle 5 & DPDP Act: Zero prohibited private data across all indexed representatives', () => {
    const allPeople = db.listPeople({ limit: 1000 }).items;
    assert(allPeople.length >= 288, 'Should index at least 288 representatives across tiers 1-4');

    for (const p of allPeople) {
      assert.doesNotThrow(() => auditDataMinimization(p), `Politician ${p.canonical_name_en} must pass DPDP minimization`);
      assert(!p.home_address, 'No home address allowed');
      assert(!p.aadhaar_number, 'No Aadhaar number allowed');
      assert(!p.pan_number, 'No PAN number allowed');
      assert(!p.personal_phone, 'No personal phone allowed');
    }
  });

  // Test 10: API Gateway handles bodyType query parameter for Tier 3 & Tier 4
  test('API Gateway: /api/v1/local-bodies handles bodyType filtering for dist_panchayat, municipality, and gram_panchayat', async () => {
    const makeRequest = (queryStr) => {
      return new Promise((resolve) => {
        let body = '';
        let status = 200;
        const mockRes = {
          setHeader() {},
          writeHead(code) { status = code; },
          end(chunk) { if (chunk) body += chunk; resolve({ status, data: JSON.parse(body) }); }
        };
        requestHandler({ url: `/api/v1/local-bodies?${queryStr}`, method: 'GET' }, mockRes);
      });
    };

    // Query District Panchayats
    const dpRes = await makeRequest('bodyType=dist_panchayat');
    assert.strictEqual(dpRes.status, 200);
    assert.strictEqual(dpRes.data.total, 34);

    // Query Municipalities
    const muniRes = await makeRequest('bodyType=municipality');
    assert.strictEqual(muniRes.status, 200);
    assert(muniRes.data.total >= 10);

    // Query Gram Panchayats
    const gpRes = await makeRequest('bodyType=gram_panchayat');
    assert.strictEqual(gpRes.status, 200);
    assert(gpRes.data.total >= 4);

    // Query All local bodies
    const allRes = await makeRequest('bodyType=all');
    assert.strictEqual(allRes.status, 200);
    assert(allRes.data.total >= 70);
  });
});
