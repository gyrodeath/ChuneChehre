// Non-partisan Civic-Tech Platform - ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Database Access Layer & Query Engine

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  auditDataMinimization,
  validateSource,
  validateLegalCase,
  validateAchievement
} from '@chunechehre/core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../../../data/tier1');

class DatabaseStore {
  constructor() {
    this.sources = new Map();
    this.people = new Map();
    this.parties = new Map();
    this.adminUnits = new Map();
    this.constituencies = new Map();
    this.localBodies = new Map();
    this.wards = new Map();
    this.officesHeld = new Map();
    this.elections = new Map();
    this.candidacies = new Map();
    this.results = new Map();
    this.affidavits = new Map();
    this.legalCases = new Map();
    this.achievements = new Map();
    this.legislativeActivities = new Map();
    this.corrections = [];
    this.changeLogs = [];
    this.ingestionRuns = [];
    this.initialized = false;
  }

  load() {
    if (this.initialized) return;

    try {
      const loadJSON = (file) => {
        const fullPath = path.join(DATA_DIR, file);
        if (fs.existsSync(fullPath)) {
          return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
        }
        return [];
      };

      // 1. Sources
      const sourcesData = loadJSON('sources.json');
      for (const s of sourcesData) {
        validateSource(s);
        this.sources.set(s.source_id, s);
      }

      // 2. Parties
      const partiesData = loadJSON('parties.json');
      for (const p of partiesData) {
        this.parties.set(p.party_id, p);
      }

      // 3. Admin Units (34 Districts, Talukas)
      const adminUnitsData = loadJSON('admin_units.json');
      for (const u of adminUnitsData) {
        this.adminUnits.set(u.unit_id, u);
      }

      // 4. Constituencies (182 Vidhan Sabha + 26 Lok Sabha + 11 Rajya Sabha seats)
      const constituenciesData = loadJSON('constituencies.json');
      for (const c of constituenciesData) {
        this.constituencies.set(c.constituency_id, c);
      }

      // 4b. Local Bodies (17 Municipal Corporations)
      const localBodiesData = loadJSON('local_bodies.json');
      for (const lb of localBodiesData) {
        this.localBodies.set(lb.local_body_id, lb);
      }

      // 4c. Wards
      const wardsData = loadJSON('wards.json');
      for (const w of wardsData) {
        this.wards.set(w.ward_id, w);
      }

      // 5. People (Tier 1: CM, Ministers, MLAs, MPs)
      const peopleData = loadJSON('people.json');
      for (const person of peopleData) {
        auditDataMinimization(person);
        this.people.set(person.person_id, person);
      }

      // 6. Offices Held
      const officesData = loadJSON('offices_held.json');
      for (const o of officesData) {
        this.officesHeld.set(o.office_id, o);
      }

      // 7. Elections & Candidacies & Results
      const electionsData = loadJSON('elections.json');
      for (const e of electionsData) {
        this.elections.set(e.election_id, e);
      }

      const candidaciesData = loadJSON('candidacies.json');
      for (const c of candidaciesData) {
        this.candidacies.set(c.candidacy_id, c);
      }

      const resultsData = loadJSON('results.json');
      for (const r of resultsData) {
        this.results.set(r.result_id, r);
      }

      // 8. Affidavits
      const affidavitsData = loadJSON('affidavits.json');
      for (const a of affidavitsData) {
        auditDataMinimization(a);
        this.affidavits.set(a.affidavit_id, a);
      }

      // 9. Legal Cases (with strict 2-person approval check)
      const legalData = loadJSON('legal_cases.json');
      for (const l of legalData) {
        const validated = validateLegalCase(l);
        this.legalCases.set(validated.case_id, validated);
      }

      // 10. Achievements
      const achievementsData = loadJSON('achievements.json');
      for (const ach of achievementsData) {
        const validated = validateAchievement(ach);
        this.achievements.set(validated.achievement_id, validated);
      }

      // 11. Legislative Activity
      const legData = loadJSON('legislative_perf.json');
      for (const act of legData) {
        this.legislativeActivities.set(act.activity_id, act);
      }

      // 12. Public Change Logs
      const changesData = loadJSON('change_logs.json');
      this.changeLogs = Array.isArray(changesData) ? changesData : [];

      this.initialized = true;
    } catch (err) {
      console.error('Failed to load database dataset:', err);
      throw err;
    }
  }

  // Find person by ID
  getPersonById(personId) {
    this.load();
    const person = this.people.get(personId);
    if (!person) return null;

    // Attach current office and party
    const offices = Array.from(this.officesHeld.values()).filter(o => o.person_id === personId);
    const currentOffice = offices.find(o => o.is_current) || offices[0] || null;

    const candidacies = Array.from(this.candidacies.values()).filter(c => c.person_id === personId);
    const latestCandidacy = candidacies.sort((a, b) => (b.election_year || 0) - (a.election_year || 0))[0];
    const party = latestCandidacy ? this.parties.get(latestCandidacy.party_id) : null;

    let constituency = null;
    if (currentOffice?.constituency_id) {
      constituency = this.constituencies.get(currentOffice.constituency_id);
    } else if (latestCandidacy?.constituency_id) {
      constituency = this.constituencies.get(latestCandidacy.constituency_id);
    }

    let localBody = null;
    let ward = null;
    if (currentOffice?.local_body_id) {
      localBody = this.localBodies.get(currentOffice.local_body_id);
    }
    if (currentOffice?.ward_id) {
      ward = this.wards.get(currentOffice.ward_id);
    }

    return {
      ...person,
      currentOffice,
      party,
      constituency,
      localBody,
      ward,
      offices
    };
  }

  // Get complete profile data
  getPoliticianProfile(personId) {
    this.load();
    const person = this.getPersonById(personId);
    if (!person) return null;

    const affidavits = Array.from(this.affidavits.values())
      .filter(a => a.person_id === personId)
      .map(a => ({
        ...a,
        source: this.sources.get(a.source_id) || null
      }));

    const cases = Array.from(this.legalCases.values())
      .filter(c => c.person_id === personId)
      .map(c => ({
        ...c,
        source: this.sources.get(c.source_id) || null
      }));

    const achievements = Array.from(this.achievements.values())
      .filter(a => a.person_id === personId)
      .map(a => {
        const source = this.sources.get(a.source_id) || null;
        return {
          ...a,
          confidence_tag: a.confidence_tag || source?.confidence_tag || 'Official record',
          source
        };
      });

    const legislativeActivities = Array.from(this.legislativeActivities.values())
      .filter(l => l.person_id === personId)
      .map(l => ({
        ...l,
        source: this.sources.get(l.source_id) || null
      }));

    // Electoral contest history
    const contests = Array.from(this.candidacies.values())
      .filter(c => c.person_id === personId)
      .map(c => {
        const election = this.elections.get(c.election_id);
        const result = Array.from(this.results.values()).find(r => r.candidacy_id === c.candidacy_id);
        const constituency = this.constituencies.get(c.constituency_id);
        const party = this.parties.get(c.party_id);
        return {
          candidacy: c,
          election,
          result,
          constituency,
          party,
          source: result?.source_id ? this.sources.get(result.source_id) : null
        };
      })
      .sort((a, b) => (b.election?.election_year || 0) - (a.election?.election_year || 0));

    return {
      person,
      affidavits,
      cases,
      achievements,
      legislativeActivities,
      contests
    };
  }

  // Representation Ladder: given a constituency or admin unit, return stacked ladder
  getRepresentationLadder({ constituencyId, districtId, talukaId, localBodyId, wardId, gramPanchayatId } = {}) {
    this.load();
    const ladder = [];

    // Resolve constituency if given
    let ac = null;
    let pc = null;
    let dist = null;

    if (constituencyId) {
      const c = this.constituencies.get(constituencyId);
      if (c?.level === 'vidhan_sabha') {
        ac = c;
        if (c.admin_unit_id) {
          dist = this.adminUnits.get(c.admin_unit_id);
        }
      } else if (c?.level === 'lok_sabha') {
        pc = c;
      }
    }

    if (districtId && !dist) {
      dist = this.adminUnits.get(districtId);
    }

    // If district is resolved but no AC was explicitly passed, resolve first AC in district
    if (!ac && dist) {
      ac = Array.from(this.constituencies.values()).find(c => c.level === 'vidhan_sabha' && c.admin_unit_id === dist.unit_id) || null;
    }

    // 1. Gram Panchayat / Ward Level (Tier 4) - Explicit coverage badge
    let targetGp = null;
    if (gramPanchayatId) {
      targetGp = this.localBodies.get(gramPanchayatId);
    } else if (talukaId) {
      targetGp = Array.from(this.localBodies.values()).find(
        b => b.body_type === 'gram_panchayat' && (b.local_body_id === talukaId || b.admin_unit_id === talukaId)
      );
    }

    if (targetGp && targetGp.status === 'established') {
      const sarpanchOffice = Array.from(this.officesHeld.values()).find(
        o => o.level === 'gram_panchayat' && o.local_body_id === targetGp.local_body_id && o.is_current
      );
      const sarpanch = sarpanchOffice ? this.getPersonById(sarpanchOffice.person_id) : null;

      ladder.push({
        tier: 4,
        level: 'gram_panchayat',
        level_name_en: `Gram Panchayat - ${targetGp.name_en}`,
        level_name_gu: `ગ્રામ પંચાયત - ${targetGp.name_gu}`,
        level_name_hi: `ग्राम पंचायत - ${targetGp.name_hi}`,
        status: sarpanch ? 'available' : 'data_not_yet_available',
        coverage_badge: targetGp.coverage_badge || '100% SEC & Panchayats Dept Certified',
        representative: sarpanch,
        sarpanch,
        up_sarpanch: targetGp.up_sarpanch_name_en,
        local_body: targetGp,
        total_wards: targetGp.total_wards,
        notes: targetGp.notes
      });
    } else {
      ladder.push({
        tier: 4,
        level: 'gram_panchayat',
        level_name_en: 'Gram Panchayat / Ward',
        level_name_gu: 'ગ્રામ પંચાયત / વોર્ડ',
        level_name_hi: 'ग्राम पंचायत / वार्ड',
        status: 'data_not_yet_available',
        coverage_badge: 'Very Limited / Official Records Pending',
        message_en: 'Official machine-readable records for Gram Panchayat representatives are currently unavailable from the State Election Commission. Unofficial sources are not published to preserve strict neutrality and accuracy.',
        message_gu: 'રાજ્ય ચૂંટણી પંચ તરફથી ગ્રામ પંચાયત પ્રતિનિધિઓ માટે સત્તાવાર મશીન-વાંચી શકાય તેવા રેકોર્ડ્સ હાલમાં ઉપલબ્ધ નથી. બિનસત્તાવાર સ્ત્રોતો પ્રકાશિત કરવામાં આવતા નથી.',
        message_hi: 'राज्य चुनाव आयोग से ग्राम पंचायत प्रतिनिधियों के लिए आधिकारिक मशीन-पठनीय रिकॉर्ड वर्तमान में उपलब्ध नहीं हैं। अनौपचारिक स्रोतों को प्रकाशित नहीं किया जाता है।',
        pilot_examples: [
          { id: 'gp-punsari', name_en: 'Punsari Gram Panchayat', name_gu: 'પુણસરી ગ્રામ પંચાયત', badge: '100% SEC & Panchayats Dept Certified (Model Smart Village)' },
          { id: 'gp-dharmaj', name_en: 'Dharmaj Gram Panchayat', name_gu: 'ધર્મજ ગ્રામ પંચાયત', badge: 'SEC Gujarat Pilot Digitization' },
          { id: 'gp-madhapar', name_en: 'Madhapar Gram Panchayat', name_gu: 'માધાપર ગ્રામ પંચાયત', badge: 'SEC Gujarat Pilot Digitization' },
          { id: 'gp-vav-gam', name_en: 'Vav Gram Panchayat', name_gu: 'વાવ ગ્રામ પંચાયત', badge: 'SEC Gujarat Pilot Digitization' }
        ]
      });
    }

    // 2. Taluka Panchayat (Tier 3)
    let targetTp = null;
    if (talukaId) {
      targetTp = this.localBodies.get(talukaId) ||
        Array.from(this.localBodies.values()).find(b => b.body_type === 'taluka_panchayat' && (b.local_body_id === `tp-${talukaId.replace('tal-', '')}` || b.local_body_id === talukaId));
    } else if (dist) {
      targetTp = Array.from(this.localBodies.values()).find(b => b.body_type === 'taluka_panchayat' && b.admin_unit_id === dist.unit_id);
    }

    if (targetTp) {
      const tpOffice = Array.from(this.officesHeld.values()).find(
        o => o.level === 'taluka_panchayat' && o.local_body_id === targetTp.local_body_id && o.is_current
      );
      const tpPramukh = tpOffice ? this.getPersonById(tpOffice.person_id) : null;

      ladder.push({
        tier: 3,
        level: 'taluka_panchayat',
        level_name_en: `Taluka Panchayat (${targetTp.name_en})`,
        level_name_gu: `તાલુકા પંચાયત (${targetTp.name_gu})`,
        level_name_hi: `तालुका पंचायत (${targetTp.name_hi})`,
        status: tpPramukh ? 'available' : 'data_not_yet_available',
        coverage_badge: targetTp.coverage_badge || '100% SEC Gujarat Verified',
        representative: tpPramukh,
        local_body: targetTp,
        total_seats: targetTp.total_seats
      });
    } else {
      ladder.push({
        tier: 3,
        level: 'taluka_panchayat',
        level_name_en: 'Taluka Panchayat Member',
        level_name_gu: 'તાલુકા પંચાયત સભ્ય',
        level_name_hi: 'तालुका पंचायत सदस्य',
        status: 'data_not_yet_available',
        coverage_badge: '100% SEC Gujarat Verified',
        message_en: 'Select your taluka to view your Taluka Panchayat Pramukh and members.',
        message_gu: 'તમારા તાલુકા પંચાયત પ્રમુખ અને સભ્યોને જોવા માટે તમારો તાલુકો પસંદ કરો.',
        message_hi: 'अपने तालुका पंचायत अध्यक्ष और सदस्यों को देखने के लिए अपना तालुका चुनें।'
      });
    }

    // 3. District Panchayat / Municipality (Tier 3)
    let targetMuni = null;
    if (localBodyId) {
      const lb = this.localBodies.get(localBodyId);
      if (lb?.body_type === 'municipality') targetMuni = lb;
    }

    if (targetMuni) {
      const muniOffice = Array.from(this.officesHeld.values()).find(
        o => o.level === 'municipality' && o.local_body_id === targetMuni.local_body_id && o.is_current
      );
      const muniPres = muniOffice ? this.getPersonById(muniOffice.person_id) : null;
      ladder.push({
        tier: 3,
        level: 'municipality',
        level_name_en: `Municipality - ${targetMuni.name_en}`,
        level_name_gu: `નગરપાલિકા - ${targetMuni.name_gu}`,
        level_name_hi: `नगरपालिका - ${targetMuni.name_hi}`,
        status: muniPres ? 'available' : 'data_not_yet_available',
        coverage_badge: targetMuni.coverage_badge || '100% SEC Gujarat Verified',
        representative: muniPres,
        local_body: targetMuni,
        total_seats: targetMuni.total_seats,
        total_wards: targetMuni.total_wards
      });
    } else if (dist) {
      const targetDp = Array.from(this.localBodies.values()).find(
        b => b.body_type === 'dist_panchayat' && b.admin_unit_id === dist.unit_id
      );

      if (dist.unit_id === 'dist-vav-tharad' || targetDp?.status === 'transitional_bifurcation') {
        ladder.push({
          tier: 3,
          level: 'dist_panchayat',
          level_name_en: `District Panchayat (${targetDp?.name_en || 'Vav-Tharad District Panchayat'})`,
          level_name_gu: `જિલ્લા પંચાયત (${targetDp?.name_gu || 'વાવ-થરાદ જિલ્લા પંચાયત'})`,
          level_name_hi: `जिला पंचायत (${targetDp?.name_hi || 'वाव-थराद जिला पंचायत'})`,
          local_body: targetDp,
          status: 'data_not_yet_available',
          coverage_badge: targetDp?.coverage_badge || 'Transitional Boundary / SEC Delimitation Pending',
          message_en: targetDp?.notes || 'Carved out of Banaskantha District via Gujarat Revenue Dept Notification in Oct 2025. Transitional administration active pending upcoming SEC local body elections.',
          message_gu: 'ગુજરાત મહેસૂલ વિભાગના જાહેરનામા (ઓક્ટોબર ૨૦૨૫) દ્વારા બનાસકાંઠા જિલ્લામાંથી વિભાજિત કરવામાં આવ્યો છે. આગામી સ્થાનિક સ્વરાજ્યની ચૂંટણી સુધી વહીવટી પ્રક્રિયા ચાલુ છે.',
          message_hi: 'गुजरात राजस्व विभाग की अधिसूचना (अक्टूबर 2025) द्वारा बनासकांठा जिले से विभाजित किया गया है। आगामी स्थानीय निकाय चुनावों तक अंतरिम प्रशासन सक्रिय है।'
        });
      } else if (targetDp) {
        const dpOffice = Array.from(this.officesHeld.values()).find(
          o => o.level === 'dist_panchayat' && o.local_body_id === targetDp.local_body_id && o.is_current
        );
        const dpPramukh = dpOffice ? this.getPersonById(dpOffice.person_id) : null;
        ladder.push({
          tier: 3,
          level: 'dist_panchayat',
          level_name_en: `District Panchayat (${targetDp.name_en})`,
          level_name_gu: `જિલ્લા પંચાયત (${targetDp.name_gu})`,
          level_name_hi: `जिला पंचायत (${targetDp.name_hi})`,
          status: dpPramukh ? 'available' : 'data_not_yet_available',
          coverage_badge: targetDp.coverage_badge || '100% SEC Gujarat Verified',
          representative: dpPramukh,
          local_body: targetDp,
          total_seats: targetDp.total_seats
        });
      } else {
        ladder.push({
          tier: 3,
          level: 'dist_panchayat',
          level_name_en: `District Panchayat (${dist.name_en})`,
          level_name_gu: `જિલ્લા પંચાયત (${dist.name_gu})`,
          level_name_hi: `जिला पंचायत (${dist.name_hi})`,
          status: 'data_not_yet_available',
          coverage_badge: '100% SEC Gujarat Verified',
          message_en: `Official member list for ${dist.name_en} District Panchayat is being structured.`
        });
      }
    } else {
      ladder.push({
        tier: 3,
        level: 'dist_panchayat',
        level_name_en: 'District Panchayat',
        level_name_gu: 'જિલ્લા પંચાયત',
        level_name_hi: 'जिला पंचायत',
        status: 'select_district',
        coverage_badge: '100% SEC Gujarat Verified',
        message_en: 'Select your district above to view your District Panchayat Pramukh and members.',
        message_gu: 'તમારા જિલ્લા પંચાયત પ્રમુખને જોવા માટે તમારો જિલ્લો પસંદ કરો.',
        message_hi: 'अपने जिला पंचायत अध्यक्ष को देखने के लिए अपना जिला चुनें।'
      });
    }

    // 3b. Tier 2: Municipal Corporation & Ward Corporators (Urban Local Body)
    let targetLb = null;
    if (localBodyId) {
      targetLb = this.localBodies.get(localBodyId);
    } else if (wardId) {
      const w = this.wards.get(wardId);
      if (w?.local_body_id) targetLb = this.localBodies.get(w.local_body_id);
    } else if (dist) {
      // Find matching municipal corporation in this district (must be municipal_corp, never dist_panchayat)
      targetLb = Array.from(this.localBodies.values()).find(
        lb => lb.body_type === 'municipal_corp' && lb.admin_unit_id === dist.unit_id
      );
    }

    if (targetLb) {
      if (targetLb.status === 'pending_first_election') {
        ladder.push({
          tier: 2,
          level: 'municipal_corp',
          level_name_en: `Municipal Corporation (${targetLb.name_en})`,
          level_name_gu: `મહાનગરપાલિકા (${targetLb.name_gu})`,
          level_name_hi: `नगर निगम (${targetLb.name_hi})`,
          local_body: targetLb,
          status: 'data_not_yet_available',
          coverage_badge: targetLb.coverage_badge || 'Delimitation / Elections Pending (SEC Gujarat)',
          message_en: targetLb.notes || 'Upgraded to Municipal Corporation by Cabinet Resolution (Jan 2025). Ward delimitation and first municipal corporation elections pending notification from State Election Commission Gujarat.',
          message_gu: 'રાજ્ય કેબિનેટ ઠરાવ (જાન્યુઆરી ૨૦૨૫) દ્વારા મહાનગરપાલિકામાં અપગ્રેડ કરવામાં આવી છે. વોર્ડ ડિલિમિટેશન અને પ્રથમ ચૂંટણી રાજ્ય ચૂંટણી પંચની સત્તાવાર જાહેરાત મુજબ પેન્ડિંગ છે.',
          message_hi: 'राज्य कैबिनेट संकल्प (जनवरी 2025) द्वारा नगर निगम में अपग्रेड किया गया है। वार्ड परिसीमन और प्रथम चुनाव राज्य चुनाव आयोग की आधिकारिक अधिसूचना के अनुसार लंबित हैं।'
        });
      } else {
        // Established Municipal Corporation
        // Find Mayor
        const mayorOffice = Array.from(this.officesHeld.values()).find(
          o => o.level === 'municipal_corp' && o.local_body_id === targetLb.local_body_id && o.office_name_en.toLowerCase().includes('mayor') && o.is_current
        );
        const mayor = mayorOffice ? this.getPersonById(mayorOffice.person_id) : null;

        // Resolve Ward
        let selectedWard = null;
        if (wardId) {
          selectedWard = this.wards.get(wardId);
        } else if (ac) {
          selectedWard = Array.from(this.wards.values()).find(w => w.ac_id === ac.constituency_id && w.local_body_id === targetLb.local_body_id);
        }
        if (!selectedWard) {
          const availableWards = Array.from(this.wards.values()).filter(w => w.local_body_id === targetLb.local_body_id);
          if (availableWards.length > 0) {
            selectedWard = availableWards[0];
          }
        }

        if (selectedWard) {
          // Find the 4 corporators for this ward
          const corporatorOffices = Array.from(this.officesHeld.values()).filter(
            o => o.level === 'municipal_corp' && o.ward_id === selectedWard.ward_id && o.is_current
          );
          const corporators = corporatorOffices.map(o => this.getPersonById(o.person_id));

          ladder.push({
            tier: 2,
            level: 'municipal_corp',
            level_name_en: `${targetLb.name_en} - Ward ${selectedWard.ward_number} (${selectedWard.name_en})`,
            level_name_gu: `${targetLb.name_gu} - વોર્ડ ${selectedWard.ward_number} (${selectedWard.name_gu})`,
            level_name_hi: `${targetLb.name_hi} - वार्ड ${selectedWard.ward_number} (${selectedWard.name_hi})`,
            local_body: targetLb,
            ward: selectedWard,
            status: corporators.length > 0 ? 'available' : 'data_not_yet_available',
            coverage_badge: '100% SEC Gujarat Verified',
            mayor,
            corporators,
            total_seats: selectedWard.total_seats || 4
          });
        } else {
          // List available wards for this corporation
          const availableWards = Array.from(this.wards.values()).filter(w => w.local_body_id === targetLb.local_body_id);
          ladder.push({
            tier: 2,
            level: 'municipal_corp',
            level_name_en: `Municipal Corporation (${targetLb.name_en})`,
            level_name_gu: `મહાનગરપાલિકા (${targetLb.name_gu})`,
            level_name_hi: `नगर निगम (${targetLb.name_hi})`,
            local_body: targetLb,
            status: 'select_ward',
            coverage_badge: '100% SEC Gujarat Verified',
            mayor,
            available_wards: availableWards,
            message_en: `Select your ward under ${targetLb.name_en} to view your 4 elected corporators.`,
            message_gu: `${targetLb.name_gu} હેઠળ તમારા ૪ ચૂંટાયેલા કોર્પોરેટરોને જોવા માટે તમારો વોર્ડ પસંદ કરો.`
          });
        }
      }
    } else if (dist) {
      ladder.push({
        tier: 2,
        level: 'municipal_corp',
        level_name_en: `Urban Local Body (${dist.name_en})`,
        level_name_gu: `શહેરી સ્થાનિક સ્વરાજ્ય (${dist.name_gu})`,
        level_name_hi: `शहरी स्थानीय निकाय (${dist.name_hi})`,
        status: 'not_applicable',
        coverage_badge: 'Rural / Nagarpalika Governed',
        message_en: `${dist.name_en} district does not have a Municipal Corporation. Check Tier 3 District Panchayat, Taluka Panchayat, or Municipality below.`,
        message_gu: `${dist.name_en} જિલ્લામાં મહાનગરપાલિકા નથી. નીચે ટાયર ૩ જિલ્લા પંચાયત, તાલુકા પંચાયત અથવા નગરપાલિકા જુઓ.`,
        message_hi: `${dist.name_en} जिले में कोई नगर निगम नहीं है। नीचे टियर 3 जिला पंचायत, तालुका पंचायत या नगर पालिका देखें।`
      });
    } else {
      ladder.push({
        tier: 2,
        level: 'municipal_corp',
        level_name_en: 'Municipal Corporation (Urban Local Body)',
        level_name_gu: 'મહાનગરપાલિકા (શહેરી સ્થાનિક સ્વરાજ્ય)',
        level_name_hi: 'नगर निगम (शहरी स्थानीय निकाय)',
        status: 'select_local_body',
        coverage_badge: 'SEC Gujarat',
        message_en: 'Select your municipal corporation above to view your Mayor and Ward Corporators.'
      });
    }

    // 4. Vidhan Sabha MLA (Tier 1 - 100% available)
    if (ac) {
      const office = Array.from(this.officesHeld.values()).find(
        o => o.constituency_id === ac.constituency_id && o.is_current
      );
      const person = office ? this.getPersonById(office.person_id) : null;
      ladder.push({
        tier: 1,
        level: 'vidhan_sabha',
        level_name_en: `Member of Legislative Assembly (MLA) - ${ac.name_en} (${ac.number})`,
        level_name_gu: `વિધાનસભા સભ્ય (ધારાસભ્ય) - ${ac.name_gu} (${ac.number})`,
        level_name_hi: `विधानसभा सदस्य (विधायक) - ${ac.name_hi} (${ac.number})`,
        status: person ? 'available' : 'data_not_yet_available',
        coverage_badge: '100% Official Verified',
        representative: person,
        constituency: ac
      });
    } else {
      ladder.push({
        tier: 1,
        level: 'vidhan_sabha',
        level_name_en: 'Member of Legislative Assembly (MLA)',
        level_name_gu: 'વિધાનસભા સભ્ય (ધારાસભ્ય)',
        level_name_hi: 'विधानसभा सदस्य (विधायक)',
        status: 'select_constituency',
        coverage_badge: '100% Official Verified',
        message_en: 'Select your assembly constituency above to see your MLA.'
      });
    }

    // 5. Lok Sabha MP (Tier 1 - 100% available)
    if (!pc && ac?.parent_pc_id) {
      pc = this.constituencies.get(ac.parent_pc_id);
    }
    if (pc) {
      const office = Array.from(this.officesHeld.values()).find(
        o => o.constituency_id === pc.constituency_id && o.is_current
      );
      const person = office ? this.getPersonById(office.person_id) : null;
      ladder.push({
        tier: 1,
        level: 'lok_sabha',
        level_name_en: `Member of Parliament (Lok Sabha) - ${pc.name_en}`,
        level_name_gu: `સંસદ સભ્ય (લોકસભા) - ${pc.name_gu}`,
        level_name_hi: `संसद सदस्य (लोकसभा) - ${pc.name_hi}`,
        status: person ? 'available' : 'data_not_yet_available',
        coverage_badge: '100% Official Verified',
        representative: person,
        constituency: pc
      });
    } else {
      ladder.push({
        tier: 1,
        level: 'lok_sabha',
        level_name_en: 'Member of Parliament (Lok Sabha)',
        level_name_gu: 'સંસદ સભ્ય (લોકસભા)',
        level_name_hi: 'संसद सदस्य (लोकसभा)',
        status: 'select_constituency',
        coverage_badge: '100% Official Verified',
        message_en: 'Select your assembly or parliamentary constituency to view your Lok Sabha MP.'
      });
    }

    // 6. Chief Minister & Council of Ministers (Tier 1)
    const cmOffice = Array.from(this.officesHeld.values()).find(o => o.office_name_en === 'Chief Minister' && o.is_current);
    const cm = cmOffice ? this.getPersonById(cmOffice.person_id) : null;
    ladder.push({
      tier: 1,
      level: 'chief_minister',
      level_name_en: 'Chief Minister of Gujarat',
      level_name_gu: 'ગુજરાતના મુખ્યમંત્રી',
      level_name_hi: 'गुजरात के मुख्यमंत्री',
      status: 'available',
      coverage_badge: '100% Official Verified',
      representative: cm
    });

    return ladder;
  }

  // List all people with equal-treatment filters and alphabetical/neutral sort
  listPeople({ level, partyId, query, limit = 50, offset = 0, fields } = {}) {
    this.load();
    const safeLimit = Math.min(1000, Math.max(1, Number.isFinite(+limit) ? parseInt(limit, 10) : 50));
    const safeOffset = Math.max(0, Number.isFinite(+offset) ? parseInt(offset, 10) : 0);

    let items = Array.from(this.people.values())
      .filter(p => !p.is_aggregate_row)
      .map(p => this.getPersonById(p.person_id));

    if (level === 'former') {
      items = items.filter(p => p.offices.some(o => o.is_current === false));
    } else if (level) {
      items = items.filter(p => p.offices.some(o => o.level === level && o.is_current));
    }

    if (partyId) {
      items = items.filter(p => p.party?.party_id === partyId);
    }

    if (query && query.trim()) {
      const q = query.trim().toLowerCase();
      items = items.filter(p =>
        p.canonical_name_en.toLowerCase().includes(q) ||
        p.canonical_name_gu.includes(q) ||
        p.canonical_name_hi.includes(q) ||
        p.constituency?.name_en.toLowerCase().includes(q) ||
        p.constituency?.name_gu.includes(q)
      );
    }

    // Principle 2: Default sort is alphabetical or random, NEVER by party or popularity
    items.sort((a, b) => a.canonical_name_en.localeCompare(b.canonical_name_en));

    const total = items.length;
    let paginated = items.slice(safeOffset, safeOffset + safeLimit);
    if (fields === 'summary') {
      paginated = paginated.map(p => ({
        person_id: p.person_id,
        canonical_name_en: p.canonical_name_en,
        canonical_name_gu: p.canonical_name_gu,
        canonical_name_hi: p.canonical_name_hi,
        party: p.party ? {
          party_id: p.party.party_id,
          abbreviation: p.party.abbreviation,
          name_en: p.party.name_en,
          name_gu: p.party.name_gu,
          name_hi: p.party.name_hi
        } : null,
        offices: p.offices.slice(0, 1).map(o => ({
          office_name_en: o.office_name_en,
          office_name_gu: o.office_name_gu,
          office_name_hi: o.office_name_hi,
          level: o.level,
          is_current: o.is_current
        })),
        constituency: p.constituency ? {
          constituency_id: p.constituency.constituency_id,
          name_en: p.constituency.name_en,
          name_gu: p.constituency.name_gu,
          name_hi: p.constituency.name_hi
        } : null
      }));
    }

    return {
      total,
      limit: safeLimit,
      offset: safeOffset,
      items: paginated
    };
  }

  // Constituencies list
  listConstituencies({ level = 'vidhan_sabha', districtId } = {}) {
    this.load();
    let items = Array.from(this.constituencies.values());
    if (level) {
      items = items.filter(c => c.level === level);
    }
    if (districtId) {
      items = items.filter(c => c.admin_unit_id === districtId);
    }
    items.sort((a, b) => (a.number || 0) - (b.number || 0));
    return items;
  }

  // Admin units (Districts / Talukas)
  listAdminUnits({ type = 'district', parentId } = {}) {
    this.load();
    let items = Array.from(this.adminUnits.values());
    if (type) {
      items = items.filter(u => u.unit_type === type);
    }
    if (parentId) {
      items = items.filter(u => u.parent_id === parentId);
    }
    items.sort((a, b) => a.name_en.localeCompare(b.name_en));
    return items;
  }

  // Elections in region (Feature F5)
  getElectionsInRegion(constituencyId) {
    this.load();
    let targetAc = null;
    let parentPcId = null;
    if (constituencyId) {
      targetAc = this.constituencies.get(constituencyId);
      if (targetAc?.parent_pc_id) {
        parentPcId = targetAc.parent_pc_id;
      }
    }

    const elections = Array.from(this.elections.values())
      .filter(e => {
        if (!constituencyId) return true;
        if (e.is_statewide || !e.constituency_id) return true;
        if (e.constituency_id === constituencyId) return true;
        if (parentPcId && e.constituency_id === parentPcId) return true;
        return false;
      })
      .map(e => {
        const candidacies = Array.from(this.candidacies.values()).filter(c => c.election_id === e.election_id);
        const candidates = candidacies.map(c => {
          const person = this.getPersonById(c.person_id);
          const result = Array.from(this.results.values()).find(r => r.candidacy_id === c.candidacy_id);
          const party = this.parties.get(c.party_id);
          const affidavit = Array.from(this.affidavits.values()).find(a => a.person_id === c.person_id && a.election_id === e.election_id);
          return {
            candidacy: c,
            person,
            party,
            result,
            affidavit_url: affidavit?.affidavit_url || null
          };
        }).sort((a, b) => (a.result?.rank || 999) - (b.result?.rank || 999));

        const constituency = this.constituencies.get(e.constituency_id);
        return {
          ...e,
          constituency,
          candidates,
          source: this.sources.get(e.source_id) || null
        };
      })
      .sort((a, b) => (b.election_year || 0) - (a.election_year || 0));

    return elections;
  }

  // Submit correction or right of reply (Feature F6)
  submitCorrection({ target_table, target_id, submission_type, message, submitted_by, contact_email, reply_text, reply_evidence_url }) {
    this.load();
    const ALLOWED_TYPES = new Set(['error_report', 'source_submission', 'add_source', 'right_of_reply', 'duplicate_merge']);
    if (!ALLOWED_TYPES.has(submission_type)) {
      throw new Error(`Invalid submission_type "${submission_type}". Must be one of: ${Array.from(ALLOWED_TYPES).join(', ')}`);
    }
    const trimmedMsg = typeof message === 'string' ? message.trim() : '';
    if (trimmedMsg.length < 5 || trimmedMsg.length > 4000) {
      throw new Error('Message must be between 5 and 4000 non-whitespace characters.');
    }
    const cleanEmail = typeof contact_email === 'string' ? contact_email.trim() : '';
    if (cleanEmail && (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) || cleanEmail.length > 254)) {
      throw new Error('Invalid contact_email format.');
    }
    const cleanSubmitter = typeof submitted_by === 'string' ? submitted_by.trim().slice(0, 120) : '';

    // Hash email for privacy (DPDP Act compliance)
    const contact_email_hash = cleanEmail
      ? crypto.createHash('sha256').update(cleanEmail.toLowerCase()).digest('hex')
      : null;

    const correction = {
      correction_id: crypto.randomUUID(),
      target_table: String(target_table).trim().slice(0, 64),
      target_id: String(target_id).trim().slice(0, 128),
      submission_type,
      message: trimmedMsg,
      submitted_by: cleanSubmitter || 'Anonymous Citizen',
      contact_email_hash,
      reply_text: typeof reply_text === 'string' ? reply_text.trim().slice(0, 4000) : null,
      reply_evidence_url: typeof reply_evidence_url === 'string' ? reply_evidence_url.trim().slice(0, 500) : null,
      status: 'received',
      created_at: new Date().toISOString()
    };

    if (this.corrections.length >= 1000) {
      this.corrections.shift();
    }
    this.corrections.push(correction);
    return correction;
  }

  // Get public changelog
  getChangeLogs() {
    this.load();
    return this.changeLogs;
  }

  // List municipal corporations & local bodies
  listLocalBodies({ bodyType = 'municipal_corp', districtId, status } = {}) {
    this.load();
    let items = Array.from(this.localBodies.values());
    if (bodyType && bodyType !== 'all') items = items.filter(b => b.body_type === bodyType);
    if (districtId) items = items.filter(b => b.admin_unit_id === districtId);
    if (status) items = items.filter(b => b.status === status);
    items.sort((a, b) => a.name_en.localeCompare(b.name_en));
    return items;
  }

  getLocalBodyById(id) {
    this.load();
    return this.localBodies.get(id) || null;
  }

  // List wards
  listWards({ localBodyId, districtId, acId } = {}) {
    this.load();
    let items = Array.from(this.wards.values());
    if (localBodyId) items = items.filter(w => w.local_body_id === localBodyId);
    if (acId) items = items.filter(w => w.ac_id === acId);
    items.sort((a, b) => (a.ward_number || 0) - (b.ward_number || 0));
    return items;
  }

  getWardById(id) {
    this.load();
    return this.wards.get(id) || null;
  }

  // Get source by ID
  getSourceById(sourceId) {
    this.load();
    return this.sources.get(sourceId) || null;
  }

  // Statewide & District-Level Insights (Interactive Explorer)
  getGujaratInsights() {
    this.load();
    const DISTRICT_REGIONS = {
      'dist-kutch': 'kachchh',
      'dist-vav-tharad': 'north',
      'dist-banaskantha': 'north',
      'dist-patan': 'north',
      'dist-mehsana': 'north',
      'dist-sabarkantha': 'north',
      'dist-aravalli': 'north',
      'dist-gandhinagar': 'north',
      'dist-ahmedabad': 'central',
      'dist-anand': 'central',
      'dist-kheda': 'central',
      'dist-mahisagar': 'central',
      'dist-panchmahal': 'central',
      'dist-dahod': 'central',
      'dist-vadodara': 'central',
      'dist-chhota-udepur': 'central',
      'dist-surendranagar': 'saurashtra',
      'dist-morbi': 'saurashtra',
      'dist-rajkot': 'saurashtra',
      'dist-jamnagar': 'saurashtra',
      'dist-devbhumi-dwarka': 'saurashtra',
      'dist-porbandar': 'saurashtra',
      'dist-junagadh': 'saurashtra',
      'dist-gir-somnath': 'saurashtra',
      'dist-amreli': 'saurashtra',
      'dist-bhavnagar': 'saurashtra',
      'dist-botad': 'saurashtra',
      'dist-narmada': 'south',
      'dist-bharuch': 'south',
      'dist-surat': 'south',
      'dist-tapi': 'south',
      'dist-dang': 'south',
      'dist-navsari': 'south',
      'dist-valsad': 'south'
    };

    const vsConstituencies = Array.from(this.constituencies.values())
      .filter(c => c.level === 'vidhan_sabha')
      .sort((a, b) => (a.number || 0) - (b.number || 0));
    const lsCount = Array.from(this.constituencies.values()).filter(c => c.level === 'lok_sabha').length;
    const rsCount = Array.from(this.officesHeld.values()).filter(o => o.level === 'rajya_sabha' && o.is_current).length;

    const mlaOfficeByAc = new Map();
    for (const o of this.officesHeld.values()) {
      if (o.level === 'vidhan_sabha' && o.is_current && o.constituency_id) {
        mlaOfficeByAc.set(o.constituency_id, o);
      }
    }

    const casesByPerson = new Map();
    for (const lc of this.legalCases.values()) {
      if (!casesByPerson.has(lc.person_id)) casesByPerson.set(lc.person_id, []);
      casesByPerson.get(lc.person_id).push(lc);
    }

    const affByPerson = new Map();
    for (const aff of this.affidavits.values()) {
      if (!affByPerson.has(aff.person_id)) affByPerson.set(aff.person_id, aff);
    }

    const reservationSplit = { GEN: 0, SC: 0, ST: 0 };
    const partyCountsMap = new Map();
    let womenMlas = 0;
    let mlasWithCases = 0;
    let mlasZeroCases = 0;
    const seenMlaPersons = new Set();

    const acRowsByDist = new Map();
    for (const ac of vsConstituencies) {
      const res = ac.reservation_type || 'GEN';
      if (reservationSplit[res] !== undefined) reservationSplit[res]++;

      const off = mlaOfficeByAc.get(ac.constituency_id);
      const rep = off ? this.getPersonById(off.person_id) : null;
      const party = rep?.party || null;
      const pKey = party?.party_id || 'party-ind';
      if (!partyCountsMap.has(pKey)) {
        partyCountsMap.set(pKey, {
          party_id: pKey,
          abbreviation: party?.abbreviation || 'IND',
          name_en: party?.name_en || 'Independent',
          name_gu: party?.name_gu || 'અપક્ષ',
          name_hi: party?.name_hi || 'निर्दलीय',
          count: 0
        });
      }
      partyCountsMap.get(pKey).count++;

      const repCases = rep ? (casesByPerson.get(rep.person_id) || []) : [];
      const resolvedCases = repCases.filter(c => c.is_resolved).length;
      const repAff = rep ? affByPerson.get(rep.person_id) : null;

      if (rep && !seenMlaPersons.has(rep.person_id)) {
        seenMlaPersons.add(rep.person_id);
        if (rep.gender === 'F') womenMlas++;
        if (repCases.length > 0) mlasWithCases++;
        else mlasZeroCases++;
      }

      if (!acRowsByDist.has(ac.admin_unit_id)) acRowsByDist.set(ac.admin_unit_id, []);
      acRowsByDist.get(ac.admin_unit_id).push({
        constituency_id: ac.constituency_id,
        number: ac.number,
        name_en: ac.name_en,
        name_gu: ac.name_gu,
        name_hi: ac.name_hi,
        reservation_type: res,
        mla: rep ? {
          person_id: rep.person_id,
          canonical_name_en: rep.canonical_name_en,
          canonical_name_gu: rep.canonical_name_gu,
          canonical_name_hi: rep.canonical_name_hi,
          gender: rep.gender,
          party_id: pKey,
          party_abbr: party?.abbreviation || 'IND',
          cases_count: repCases.length,
          resolved_cases_count: resolvedCases,
          formatted_assets: repAff?.declared_assets?.formatted_total || null
        } : null
      });
    }

    const districtsList = Array.from(this.adminUnits.values())
      .filter(u => u.unit_type === 'district')
      .map(d => {
        const acs = acRowsByDist.get(d.unit_id) || [];
        const dRes = { GEN: 0, SC: 0, ST: 0 };
        const dParties = {};
        let dCasesMlas = 0;
        for (const ac of acs) {
          if (dRes[ac.reservation_type] !== undefined) dRes[ac.reservation_type]++;
          const abbr = ac.mla?.party_abbr || 'IND';
          dParties[abbr] = (dParties[abbr] || 0) + 1;
          if (ac.mla && ac.mla.cases_count > 0) dCasesMlas++;
        }
        const lbs = Array.from(this.localBodies.values()).filter(b => b.admin_unit_id === d.unit_id);
        return {
          unit_id: d.unit_id,
          name_en: d.name_en,
          name_gu: d.name_gu,
          name_hi: d.name_hi,
          region: DISTRICT_REGIONS[d.unit_id] || 'central',
          is_new_2025: d.unit_id === 'dist-vav-tharad',
          ac_count: acs.length,
          reservation_counts: dRes,
          party_counts: dParties,
          cases_mla_count: dCasesMlas,
          local_bodies_count: lbs.length,
          constituencies: acs
        };
      })
      .sort((a, b) => a.name_en.localeCompare(b.name_en));

    const partyBreakdown = Array.from(partyCountsMap.values()).sort((a, b) => b.count - a.count);

    return {
      statewide_summary: {
        total_districts: districtsList.length,
        total_vidhan_sabha_seats: vsConstituencies.length,
        total_lok_sabha_seats: lsCount,
        total_rajya_sabha_seats: rsCount,
        total_politicians_indexed: this.people.size,
        reservation_split: reservationSplit,
        women_mlas_count: womenMlas,
        mlas_with_declared_cases: mlasWithCases,
        mlas_zero_cases: mlasZeroCases,
        total_legal_cases_tracked: this.legalCases.size,
        party_breakdown_mlas: partyBreakdown
      },
      districts: districtsList
    };
  }

  // Side-by-Side Representative Comparison (Principle 2: Equal Treatment)
  comparePoliticians(personIdA, personIdB) {
    this.load();
    const profA = this.getPoliticianProfile(personIdA);
    const profB = this.getPoliticianProfile(personIdB);
    if (!profA || !profB) return null;

    const normalizeForCompare = (prof) => {
      const aff = prof.affidavits?.[0] || null;
      const cases = prof.cases || [];
      const resolvedCount = cases.filter(c => c.is_resolved).length;
      const convictedCount = cases.filter(c => c.current_status === 'convicted').length;
      const pendingCount = cases.length - resolvedCount - convictedCount;
      const latestContest = prof.contests?.[0] || null;
      const latestLeg = prof.legislativeActivities?.[0] || null;

      return {
        person: prof.person,
        latest_affidavit: aff,
        case_stats: {
          total: cases.length,
          pending: pendingCount,
          convicted: convictedCount,
          resolved: resolvedCount
        },
        achievements_count: (prof.achievements || []).length,
        achievements: (prof.achievements || []).slice(0, 3),
        latest_contest: latestContest,
        legislative_summary: latestLeg
      };
    };

    return [normalizeForCompare(profA), normalizeForCompare(profB)];
  }
}

export const db = new DatabaseStore();
