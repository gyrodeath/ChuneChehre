// Ingestion Pipeline - ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Automated Data Quality Audit & Ingestion Quality Report

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  LEGAL_STATUS_TAXONOMY,
  CONFIDENCE_TAGS,
  auditDataMinimization,
  validateSource,
  validateLegalCase,
  validateAchievement
} from '@chunechehre/core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TIER1_DIR = path.resolve(__dirname, '../../../data/tier1');

export function runDataQualityAudit() {
  console.log('--- Running ChuneChehre Automated Data Quality Audit ---');
  const report = {
    timestamp: new Date().toISOString(),
    metrics: {},
    checks: [],
    status: 'PASSED'
  };

  const loadJSON = (file) => JSON.parse(fs.readFileSync(path.join(TIER1_DIR, file), 'utf8'));

  const sources = loadJSON('sources.json');
  const parties = loadJSON('parties.json');
  const adminUnits = loadJSON('admin_units.json');
  const constituencies = loadJSON('constituencies.json');
  const people = loadJSON('people.json');
  const offices = loadJSON('offices_held.json');
  const elections = loadJSON('elections.json');
  const candidacies = loadJSON('candidacies.json');
  const results = loadJSON('results.json');
  const affidavits = loadJSON('affidavits.json');
  const legalCases = loadJSON('legal_cases.json');
  const achievements = loadJSON('achievements.json');
  const localBodies = fs.existsSync(path.join(TIER1_DIR, 'local_bodies.json'))
    ? loadJSON('local_bodies.json') : [];
  const wards = fs.existsSync(path.join(TIER1_DIR, 'wards.json'))
    ? loadJSON('wards.json') : [];

  const sourceMap = new Map(sources.map(s => [s.source_id, s]));

  // Check 1: Sources completeness & schema
  let invalidSources = 0;
  for (const s of sources) {
    try {
      validateSource(s);
    } catch (err) {
      invalidSources++;
    }
  }
  report.checks.push({
    name: 'Principle 1: Source Schema & Taxonomy Validation',
    total_sources: sources.length,
    valid: invalidSources === 0,
    failures: invalidSources
  });

  // Check 2: 100% of facts link to valid sources (Principle 1)
  let missingSourceCount = 0;
  const verifySourceRef = (item, type) => {
    if (!item.source_id || !sourceMap.has(item.source_id)) {
      missingSourceCount++;
    }
  };

  offices.forEach(o => verifySourceRef(o, 'office'));
  elections.forEach(e => verifySourceRef(e, 'election'));
  candidacies.forEach(c => verifySourceRef(c, 'candidacy'));
  results.forEach(r => verifySourceRef(r, 'result'));
  affidavits.forEach(a => verifySourceRef(a, 'affidavit'));
  legalCases.forEach(l => verifySourceRef(l, 'legal_case'));
  achievements.forEach(ach => verifySourceRef(ach, 'achievement'));

  report.checks.push({
    name: 'Principle 1: Mandatory Source Traceability (No source, no publication)',
    missing_sources: missingSourceCount,
    valid: missingSourceCount === 0
  });

  // Check 3: Principle 5 Data Minimization Audit
  let privacyBreaches = 0;
  const auditList = [people, offices, affidavits, legalCases, achievements];
  for (const list of auditList) {
    for (const item of list) {
      try {
        auditDataMinimization(item);
      } catch (err) {
        privacyBreaches++;
      }
    }
  }
  report.checks.push({
    name: 'Principle 5: Public-Role Privacy Audit (Zero Aadhaar, PAN, phone, home address)',
    breaches_found: privacyBreaches,
    valid: privacyBreaches === 0
  });

  // Check 4: Principle 3 Legal Status Taxonomy & Dual Approval
  let invalidLegalCases = 0;
  for (const lc of legalCases) {
    try {
      validateLegalCase(lc);
    } catch (err) {
      invalidLegalCases++;
    }
  }
  report.checks.push({
    name: 'Principle 3: Legal Status Taxonomy & Dual-Reviewer Gate',
    total_cases: legalCases.length,
    invalid_cases: invalidLegalCases,
    valid: invalidLegalCases === 0
  });

  // Check 5: Representation Coverage Counts
  const acCount = constituencies.filter(c => c.level === 'vidhan_sabha').length;
  const pcCount = constituencies.filter(c => c.level === 'lok_sabha').length;
  const distCount = adminUnits.filter(u => u.unit_type === 'district').length;
  const vavTharadExists = adminUnits.some(u => u.unit_id === 'dist-vav-tharad');

  report.checks.push({
    name: 'Gujarat Context: 182 Vidhan Sabha ACs + 26 Lok Sabha PCs + 34 Districts',
    vidhan_sabha_seats: acCount,
    lok_sabha_seats: pcCount,
    districts_count: distCount,
    vav_tharad_notified: vavTharadExists,
    valid: acCount === 182 && pcCount === 26 && distCount === 34 && vavTharadExists
  });

  // Check 6: Tier 2 Municipal Corporations (17 Corps: 8 established + 9 upgraded with honest gaps)
  const municipalCorps = localBodies.filter(b => b.body_type === 'municipal_corp');
  const establishedCorps = municipalCorps.filter(b => b.status === 'established');
  const upgradedCorps = municipalCorps.filter(b => b.status === 'pending_first_election');
  const allUpgradedHaveBadges = upgradedCorps.every(b => b.coverage_badge && b.notes);

  report.checks.push({
    name: 'Tier 2 Municipal Corporations: 17 Corporations Audit & Honest Gaps',
    total_corps: municipalCorps.length,
    established_corps: establishedCorps.length,
    upgraded_pending_corps: upgradedCorps.length,
    wards_cataloged: wards.length,
    honest_gaps_declared: allUpgradedHaveBadges,
    valid: municipalCorps.length === 17 && establishedCorps.length === 8 && upgradedCorps.length === 9 && allUpgradedHaveBadges
  });

  // Check 7: Tier 3 Panchayats & Municipalities Audit
  const districtPanchayats = localBodies.filter(b => b.body_type === 'dist_panchayat');
  const municipalities = localBodies.filter(b => b.body_type === 'municipality');
  const talukaPanchayats = localBodies.filter(b => b.body_type === 'taluka_panchayat');
  const establishedDps = districtPanchayats.filter(b => b.status === 'established');
  const transitionalDps = districtPanchayats.filter(b => b.status === 'transitional_bifurcation');

  report.checks.push({
    name: 'Tier 3 Panchayats & Municipalities: 34 District Panchayats & Nagarpalikas',
    total_district_panchayats: districtPanchayats.length,
    established_district_panchayats: establishedDps.length,
    transitional_district_panchayats: transitionalDps.length,
    total_municipalities: municipalities.length,
    total_taluka_panchayats: talukaPanchayats.length,
    valid: districtPanchayats.length === 34 && establishedDps.length === 33 && transitionalDps.length === 1 && municipalities.length > 0 && talukaPanchayats.length > 0
  });

  // Check 8: Tier 4 Gram Panchayats & Honest Coverage Audit
  const gramPanchayats = localBodies.filter(b => b.body_type === 'gram_panchayat');
  const allGpsHaveCoverageBadges = gramPanchayats.every(b => b.coverage_badge && b.source_id);

  report.checks.push({
    name: 'Tier 4 Gram Panchayats: Pilot Digitized & Honest Coverage Badges',
    total_model_gram_panchayats: gramPanchayats.length,
    coverage_badges_verified: allGpsHaveCoverageBadges,
    valid: gramPanchayats.length > 0 && allGpsHaveCoverageBadges
  });

  // Summary Metrics
  report.metrics = {
    total_sources: sources.length,
    total_politicians_indexed: people.length,
    total_vidhan_sabha_seats: acCount,
    total_lok_sabha_seats: pcCount,
    total_districts: distCount,
    total_municipal_corporations: municipalCorps.length,
    established_municipal_corporations: establishedCorps.length,
    upgraded_pending_corporations: upgradedCorps.length,
    total_district_panchayats: districtPanchayats.length,
    total_municipalities_cataloged: municipalities.length,
    total_taluka_panchayats_cataloged: talukaPanchayats.length,
    total_model_gram_panchayats: gramPanchayats.length,
    total_wards_cataloged: wards.length,
    total_corporators_and_mayors: offices.filter(o => o.level === 'municipal_corp').length,
    total_district_pramukhs: offices.filter(o => o.level === 'dist_panchayat').length,
    total_municipality_presidents: offices.filter(o => o.level === 'municipality').length,
    total_taluka_pramukhs: offices.filter(o => o.level === 'taluka_panchayat').length,
    total_sarpanchs: offices.filter(o => o.level === 'gram_panchayat').length,
    total_legal_cases_tracked: legalCases.length,
    total_achievements_verified: achievements.length,
    affidavits_parsed: affidavits.length
  };

  const allPassed = report.checks.every(c => c.valid);
  report.status = allPassed ? 'PASSED' : 'FAILED';

  console.log(`Audit Status: ${report.status}`);
  console.log('Metrics:', JSON.stringify(report.metrics, null, 2));

  // Save quality report
  fs.writeFileSync(path.join(TIER1_DIR, 'quality_report.json'), JSON.stringify(report, null, 2));
  return report;
}

if (process.argv[1] && process.argv[1].endsWith('data_quality_report.js')) {
  runDataQualityAudit();
}
