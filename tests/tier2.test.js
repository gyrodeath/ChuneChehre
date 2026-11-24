// ChuneChehre - Tier 2 Municipal Corporations & Wards Tests
import { test, describe } from 'node:test';
import assert from 'node:assert';
import { db } from '@chunechehre/database';
import { MultiScriptSearchEngine } from '@chunechehre/search';
import { requestHandler } from '../apps/web/src/server.js';

describe('Phase 2: Tier 2 Municipal Corporations (17 Corps & Wards)', () => {
  // Test 1: All 17 Municipal Corporations exist
  test('Gujarat Context: Exactly 17 Municipal Corporations cataloged (8 established, 9 upgraded)', () => {
    const allCorps = db.listLocalBodies({ bodyType: 'municipal_corp' });
    assert.strictEqual(allCorps.length, 17, 'Must have exactly 17 municipal corporations');

    const established = allCorps.filter(c => c.status === 'established');
    const upgraded = allCorps.filter(c => c.status === 'pending_first_election');

    assert.strictEqual(established.length, 8, 'Must have 8 established municipal corporations');
    assert.strictEqual(upgraded.length, 9, 'Must have 9 newly upgraded municipal corporations (Jan 2025)');

    // Verify key corporations
    const amc = allCorps.find(c => c.local_body_id === 'mc-amc');
    const smc = allCorps.find(c => c.local_body_id === 'mc-smc');
    const navsari = allCorps.find(c => c.local_body_id === 'mc-navsari');
    const anand = allCorps.find(c => c.local_body_id === 'mc-anand');

    assert(amc, 'Ahmedabad Municipal Corporation must exist');
    assert(smc, 'Surat Municipal Corporation must exist');
    assert(navsari, 'Navsari Municipal Corporation must exist');
    assert(anand, 'Anand Municipal Corporation must exist');
  });

  // Test 2: Honest gap reporting on 9 upgraded corporations
  test('Honest Gaps: 9 upgraded corporations explicitly declare pending elections and delimitation badge', () => {
    const upgraded = db.listLocalBodies({ status: 'pending_first_election' });
    for (const corp of upgraded) {
      assert(corp.coverage_badge.includes('Pending') || corp.coverage_badge.includes('Delimitation'),
        `Corporation ${corp.name_en} must declare honest pending coverage badge`);
      assert(corp.notes.includes('2025'), `Notes for ${corp.name_en} must cite January 2025 Cabinet decision`);

      // Verify ladder returns data_not_yet_available state
      const ladder = db.getRepresentationLadder({ localBodyId: corp.local_body_id });
      const tier2 = ladder.find(l => l.tier === 2);
      assert(tier2, 'Tier 2 level must be present');
      assert.strictEqual(tier2.status, 'data_not_yet_available', 'Upgraded corp must report data_not_yet_available');
      assert(tier2.coverage_badge, 'Must have honest coverage badge');
    }
  });

  // Test 3: Ward-level representation ladder returns Mayor & 4 Corporators
  test('Ward-level representation: Ghatlodia Ward returns Mayor and 4 corporators with 50% women reservation', () => {
    const ladder = db.getRepresentationLadder({ localBodyId: 'mc-amc', wardId: 'ward-amc-01' });
    const tier2 = ladder.find(l => l.tier === 2);

    assert(tier2, 'Tier 2 entry must exist in ladder');
    assert.strictEqual(tier2.status, 'available');
    assert.strictEqual(tier2.coverage_badge, '100% SEC Gujarat Verified');

    // Verify Mayor
    assert(tier2.mayor, 'Mayor must be present');
    assert.strictEqual(tier2.mayor.canonical_name_en, 'Pratibha Jain');

    // Verify 4 corporators
    assert(tier2.corporators, 'Must list corporators');
    assert.strictEqual(tier2.corporators.length, 4, 'Must have exactly 4 corporators for the ward');

    // Check women reservation (at least 2 women out of 4)
    const womenCount = tier2.corporators.filter(c => c.gender === 'F').length;
    assert(womenCount >= 2, 'Must have at least 50% women representation in ward corporators');
  });

  // Test 4: Multi-party municipal representation (BJP, INC, AAP)
  test('Equal Treatment & Multi-Party representation in Municipal Corporations', () => {
    // Danilimda Ward (AMC) has INC corporators
    const danilimdaLadder = db.getRepresentationLadder({ localBodyId: 'mc-amc', wardId: 'ward-amc-16' });
    const danilimdaTier2 = danilimdaLadder.find(l => l.tier === 2);
    assert(danilimdaTier2.corporators.some(c => c.party?.abbreviation === 'INC'), 'Danilimda must have INC corporators');

    // Varachha Ward (SMC) has AAP corporators
    const varachhaLadder = db.getRepresentationLadder({ localBodyId: 'mc-smc', wardId: 'ward-smc-04' });
    const varachhaTier2 = varachhaLadder.find(l => l.tier === 2);
    assert(varachhaTier2.corporators.some(c => c.party?.abbreviation === 'AAP'), 'Varachha must have AAP corporators');
  });

  // Test 5: Corporator profile dossier & SEC source traceability
  test('Corporator Profile: Form 26 statutory affidavits and SEC certified vote results', () => {
    // Profile for Pratibha Jain (Mayor)
    const mayorProfile = db.getPoliticianProfile('p-mayor-pratibha-jain');
    assert(mayorProfile, 'Mayor profile must exist');
    assert(mayorProfile.person.offices.some(o => o.level === 'municipal_corp'), 'Must hold municipal_corp office');

    // Profile for a ward corporator
    const corpProfile = db.getPoliticianProfile('p-corp-amc-01-1');
    assert(corpProfile, 'Corporator profile must exist');
    assert(corpProfile.affidavits.length > 0, 'Must have Form 26 affidavit');
    assert(corpProfile.affidavits[0].source.source_id.includes('sec'), 'Source must be SEC Gujarat');
    assert(corpProfile.contests.length > 0, 'Must have election contest data');
    assert(corpProfile.contests[0].result.votes_received > 0, 'Must have votes received');
  });

  // Test 6: Multi-script search finds corporators across 3 languages
  test('Multi-Script Search: Finds Mayors and Corporators in Gujarati, Hindi, and English', () => {
    const engine = new MultiScriptSearchEngine(db);
    engine.buildIndex();

    // Search Mayor Pratibha Jain
    const resEn = engine.search('Pratibha Jain');
    const resGu = engine.search('પ્રતિભા જૈન');
    const resHi = engine.search('प्रतिभा जैन');

    assert(resEn.some(p => p.canonical_name_en === 'Pratibha Jain'), 'Must find via English');
    assert(resGu.some(p => p.canonical_name_en === 'Pratibha Jain'), 'Must find via Gujarati');
    assert(resHi.some(p => p.canonical_name_en === 'Pratibha Jain'), 'Must find via Hindi');

    // Search Surat Mayor Daxesh Mavani
    const smcEn = engine.search('Daxesh Mavani');
    const smcGu = engine.search('દક્ષેશ માવાણી');
    assert(smcEn.some(p => p.canonical_name_en.includes('Daxesh')), 'Must find Surat Mayor via English');
    assert(smcGu.some(p => p.canonical_name_en.includes('Daxesh')), 'Must find Surat Mayor via Gujarati');
  });

  // Test 7: API endpoints for local-bodies and wards
  test('API Gateway: /api/v1/local-bodies and /api/v1/local-bodies/:id/wards return correct payloads', () => {
    let capturedData = null;
    let statusCode = null;

    const mockRes = {
      setHeader() {},
      writeHead(code) { statusCode = code; },
      end(chunk) {
        if (chunk) capturedData = JSON.parse(chunk);
      }
    };

    // Test list local bodies
    requestHandler({ url: '/api/v1/local-bodies', method: 'GET' }, mockRes);
    assert.strictEqual(statusCode, 200);
    assert.strictEqual(capturedData.total, 17);
    assert.strictEqual(capturedData.established_count, 8);
    assert.strictEqual(capturedData.upgraded_pending_count, 9);

    // Test list wards for AMC
    requestHandler({ url: '/api/v1/local-bodies/mc-amc/wards', method: 'GET' }, mockRes);
    assert.strictEqual(statusCode, 200);
    assert(capturedData.total > 0, 'Must return wards for AMC');
    assert(capturedData.items[0].ward_number > 0, 'Ward must have ward number');
  });
});
