// Build and update comprehensive elections dataset for Feature F5
// Enforces official schedules, silence-period rules (RPA s.126/126A), and honest upcoming gaps

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TIER1_DIR = path.resolve(__dirname, '../../../data/tier1');

const loadJSON = (f) => JSON.parse(fs.readFileSync(path.join(TIER1_DIR, f), 'utf8'));
const saveJSON = (f, d) => fs.writeFileSync(path.join(TIER1_DIR, f), JSON.stringify(d, null, 2), 'utf8');

const sources = loadJSON('sources.json');
const sourceMap = new Map(sources.map(s => [s.source_id, s]));

// 1. Add missing sources
const newSources = [
  {
    source_id: 'src-eci-vav-bypoll-2024',
    title: 'ECI Press Note: Schedule for Bye-elections to Assembly Constituencies (Vav 07-Gujarat) 2024',
    source_type: 'eci',
    url: 'https://eci.gov.in/files/file/15890-schedule-for-bye-elections-to-assembly-constituencies-2024/',
    retrieval_date: '2024-11-24',
    confidence_tag: 'Official record',
    verification_notes: 'ECI Press Note No. ECI/PN/164/2024 dated 15 Oct 2024'
  },
  {
    source_id: 'src-eci-notification-2027-pending',
    title: 'Gujarat Legislative Assembly 15th Term Tenure Record',
    source_type: 'legislative_record',
    url: 'https://gujaratassembly.gov.in',
    retrieval_date: '2026-11-24',
    confidence_tag: 'Official record',
    verification_notes: 'Term of 15th Gujarat Vidhan Sabha expires in December 2027. Official ECI election schedule pending notification.'
  }
];

for (const s of newSources) {
  if (!sourceMap.has(s.source_id)) {
    sources.push(s);
    sourceMap.set(s.source_id, s);
  }
}
saveJSON('sources.json', sources);
console.log(`Saved ${sources.length} sources.`);

// 2. Comprehensive Elections
const ELECTIONS_DATA = [
  {
    election_id: 'elec-vs-2022-ac41',
    state_code: 'GJ',
    election_type: 'vidhan_sabha',
    constituency_id: 'ac-41',
    title_en: 'Gujarat Legislative Assembly General Election 2022 - Ghatlodia (41)',
    title_gu: 'ગુજરાત વિધાનસભા સામાન્ય ચૂંટણી ૨૦૨૨ - ઘાટલોડિયા (૪૧)',
    title_hi: 'गुजरात विधानसभा सामान्य चुनाव 2022 - घाटलोडिया (41)',
    election_year: 2022,
    phase: 'Phase 2',
    status: 'completed',
    schedule: {
      notification_date: '2022-11-10',
      nomination_deadline: '2022-11-17',
      scrutiny_date: '2022-11-18',
      withdrawal_deadline: '2022-11-21',
      polling_date: '2022-12-05',
      counting_date: '2022-12-08'
    },
    polling_date: '2022-12-05',
    counting_date: '2022-12-08',
    total_voters: 418436,
    total_votes_polled: 247055,
    nota_votes: 3848,
    turnout_pct: 59.04,
    silence_period_status: 'inactive',
    silence_period_rules: 'RPA 1951 s.126 & s.126A enforced during 48h pre-poll window',
    source_id: 'src-eci-results-2022'
  },
  {
    election_id: 'elec-vs-2022-ac11',
    state_code: 'GJ',
    election_type: 'vidhan_sabha',
    constituency_id: 'ac-11',
    title_en: 'Gujarat Legislative Assembly General Election 2022 - Vadgam (11)',
    title_gu: 'ગુજરાત વિધાનસભા સામાન્ય ચૂંટણી ૨૦૨૨ - વડગામ (૧૧)',
    title_hi: 'गुजरात विधानसभा सामान्य चुनाव 2022 - वडगाम (11)',
    election_year: 2022,
    phase: 'Phase 2',
    status: 'completed',
    schedule: {
      notification_date: '2022-11-10',
      nomination_deadline: '2022-11-17',
      scrutiny_date: '2022-11-18',
      withdrawal_deadline: '2022-11-21',
      polling_date: '2022-12-05',
      counting_date: '2022-12-08'
    },
    polling_date: '2022-12-05',
    counting_date: '2022-12-08',
    total_voters: 290884,
    total_votes_polled: 192840,
    nota_votes: 2130,
    turnout_pct: 66.29,
    silence_period_status: 'inactive',
    silence_period_rules: 'RPA 1951 s.126 & s.126A enforced during 48h pre-poll window',
    source_id: 'src-eci-results-2022'
  },
  {
    election_id: 'elec-vs-2024-ac7',
    state_code: 'GJ',
    election_type: 'vidhan_sabha_bypoll',
    constituency_id: 'ac-7',
    title_en: 'Gujarat Vidhan Sabha Bye-Election 2024 - Vav (07)',
    title_gu: 'ગુજરાત વિધાનસભા પેટાચૂંટણી ૨૦૨૪ - વાવ (૦૭)',
    title_hi: 'गुजरात विधानसभा उपचुनाव 2024 - वाव (07)',
    election_year: 2024,
    phase: 'Bypoll Single Phase',
    status: 'completed',
    schedule: {
      notification_date: '2024-10-18',
      nomination_deadline: '2024-10-25',
      scrutiny_date: '2024-10-28',
      withdrawal_deadline: '2024-10-30',
      polling_date: '2024-11-13',
      counting_date: '2024-11-23'
    },
    polling_date: '2024-11-13',
    counting_date: '2024-11-23',
    total_voters: 310681,
    total_votes_polled: 219185,
    nota_votes: 3120,
    turnout_pct: 70.55,
    notes_en: 'By-election necessitated by vacancy following Geniben Thakor’s election to the 18th Lok Sabha.',
    notes_gu: 'ગેનીબેન ઠાકોર ૧૮મી લોકસભામાં ચૂંટાતા ખાલી પડેલી બેઠક માટે યોજાયેલી પેટાચૂંટણી.',
    silence_period_status: 'inactive',
    silence_period_rules: 'RPA 1951 s.126 & s.126A enforced during 48h pre-poll window',
    source_id: 'src-eci-vav-bypoll-2024'
  },
  {
    election_id: 'elec-ls-2024-banaskantha',
    state_code: 'GJ',
    election_type: 'lok_sabha',
    constituency_id: 'pc-banaskantha',
    title_en: '18th Lok Sabha General Election 2024 - Banaskantha (02)',
    title_gu: '૧૮મી લોકસભા સામાન્ય ચૂંટણી ૨૦૨૪ - બનાસકાંઠા (૦૨)',
    title_hi: '18वीं लोकसभा सामान्य चुनाव 2024 - बनासकांठा (02)',
    election_year: 2024,
    phase: 'Phase 3',
    status: 'completed',
    schedule: {
      notification_date: '2024-04-12',
      nomination_deadline: '2024-04-19',
      scrutiny_date: '2024-04-20',
      withdrawal_deadline: '2024-04-22',
      polling_date: '2024-05-07',
      counting_date: '2024-06-04'
    },
    polling_date: '2024-05-07',
    counting_date: '2024-06-04',
    total_voters: 1927840,
    total_votes_polled: 1335800,
    nota_votes: 11420,
    turnout_pct: 69.29,
    silence_period_status: 'inactive',
    silence_period_rules: 'RPA 1951 s.126 & s.126A enforced during 48h pre-poll window',
    source_id: 'src-eci-results-2024'
  },
  {
    election_id: 'elec-ls-2024-gandhinagar',
    state_code: 'GJ',
    election_type: 'lok_sabha',
    constituency_id: 'pc-gandhinagar',
    title_en: '18th Lok Sabha General Election 2024 - Gandhinagar (06)',
    title_gu: '૧૮મી લોકસભા સામાન્ય ચૂંટણી ૨૦૨૪ - ગાંધીનગર (૦૬)',
    title_hi: '18वीं लोकसभा सामान्य चुनाव 2024 - गांधीनगर (06)',
    election_year: 2024,
    phase: 'Phase 3',
    status: 'completed',
    schedule: {
      notification_date: '2024-04-12',
      nomination_deadline: '2024-04-19',
      scrutiny_date: '2024-04-20',
      withdrawal_deadline: '2024-04-22',
      polling_date: '2024-05-07',
      counting_date: '2024-06-04'
    },
    polling_date: '2024-05-07',
    counting_date: '2024-06-04',
    total_voters: 2154000,
    total_votes_polled: 1289000,
    nota_votes: 12400,
    turnout_pct: 59.84,
    silence_period_status: 'inactive',
    silence_period_rules: 'RPA 1951 s.126 & s.126A enforced during 48h pre-poll window',
    source_id: 'src-eci-results-2024'
  },
  {
    election_id: 'elec-ls-2024-surat',
    state_code: 'GJ',
    election_type: 'lok_sabha',
    constituency_id: 'pc-surat',
    title_en: '18th Lok Sabha General Election 2024 - Surat (24)',
    title_gu: '૧૮મી લોકસભા સામાન્ય ચૂંટણી ૨૦૨૪ - સુરત (૨૪)',
    title_hi: '18वीं लोकसभा सामान्य चुनाव 2024 - सूरत (24)',
    election_year: 2024,
    phase: 'Phase 3 (Uncontested)',
    status: 'uncontested_declared',
    schedule: {
      notification_date: '2024-04-12',
      nomination_deadline: '2024-04-19',
      scrutiny_date: '2024-04-20',
      withdrawal_deadline: '2024-04-22',
      declaration_date: '2024-04-22'
    },
    polling_date: '2024-05-07',
    counting_date: '2024-06-04',
    total_voters: 1750000,
    total_votes_polled: 0,
    nota_votes: 0,
    turnout_pct: 0,
    notes_en: 'Winner declared uncontested under Rule 11 of Conduct of Elections Rules, 1961.',
    notes_gu: 'ચૂંટણી સંચાલન નિયમો ૧૯૬૧ ના નિયમ ૧૧ હેઠળ બિનહરીફ વિજેતા જાહેર.',
    silence_period_status: 'inactive',
    silence_period_rules: 'RPA 1951 s.126 & s.126A enforced',
    source_id: 'src-eci-results-2024'
  },
  {
    election_id: 'elec-sec-mc-2021',
    state_code: 'GJ',
    election_type: 'municipal',
    title_en: 'Gujarat Municipal Corporations General Elections 2021 (6 Corporations)',
    title_gu: 'ગુજરાત મહાનગરપાલિકા સામાન્ય ચૂંટણી ૨૦૨૧ (૬ મહાનગરપાલિકાઓ)',
    title_hi: 'गुजरात नगर निगम सामान्य चुनाव 2021 (6 नगर निगम)',
    is_statewide: true,
    election_year: 2021,
    phase: 'Statewide Local Body Phase',
    status: 'completed',
    schedule: {
      notification_date: '2021-02-01',
      nomination_deadline: '2021-02-06',
      scrutiny_date: '2021-02-08',
      withdrawal_deadline: '2021-02-09',
      polling_date: '2021-02-21',
      counting_date: '2021-02-23'
    },
    polling_date: '2021-02-21',
    counting_date: '2021-02-23',
    source_id: 'src-sec-gujarat'
  },
  {
    election_id: 'elec-sec-2026-ulb',
    state_code: 'GJ',
    election_type: 'municipal',
    title_en: 'SEC Gujarat Urban Local Bodies General Elections (17 Corps & Municipalities)',
    title_gu: 'રાજ્ય ચૂંટણી પંચ શહેરી સ્થાનિક સ્વરાજ્ય સામાન્ય ચૂંટણીઓ (૧૭ મહાનગરપાલિકાઓ અને નગરપાલિકાઓ)',
    title_hi: 'राज्य चुनाव आयोग शहरी स्थानीय निकाय सामान्य चुनाव (17 नगर निगम एवं नगरपालिकाएं)',
    is_statewide: true,
    status: 'upcoming_pending_notification',
    coverage_badge: 'Delimitation / SEC Notification Pending',
    schedule: {
      notification_date: 'Pending Official SEC Notification',
      nomination_deadline: 'Pending',
      scrutiny_date: 'Pending',
      withdrawal_deadline: 'Pending',
      polling_date: 'Expected 2026-2027',
      counting_date: 'Expected 2026-2027'
    },
    notes_en: 'First municipal elections for 9 newly upgraded cities (Navsari, Gandhidham, Morbi, Vapi, Anand, Surendranagar, Mehsana, Porbandar, Nadiad) following Jan 2025 Cabinet Upgrades. Awaiting State Election Commission notification.',
    notes_gu: 'જાન્યુઆરી ૨૦૨૫ કેબિનેટ અપગ્રેડ પછી ૯ નવી મહાનગરપાલિકાઓ માટે પ્રથમ સામાન્ય ચૂંટણી. રાજ્ય ચૂંટણી પંચની સત્તાવાર જાહેરાતની રાહ જોવાઈ રહી છે.',
    silence_period_status: 'inactive',
    silence_period_rules: 'Gujarat Provincial Municipal Corporations Act & SEC Rules apply',
    source_id: 'src-cabinet-mc-upgrade-2025'
  },
  {
    election_id: 'elec-vs-2027-general',
    state_code: 'GJ',
    election_type: 'vidhan_sabha',
    title_en: '16th Gujarat Legislative Assembly General Election',
    title_gu: '૧૬મી ગુજરાત વિધાનસભા સામાન્ય ચૂંટણી',
    title_hi: '16वीं गुजरात विधानसभा सामान्य चुनाव',
    is_statewide: true,
    status: 'upcoming_pending_notification',
    coverage_badge: 'Expected Late 2027 / ECI Notification Pending',
    schedule: {
      notification_date: 'Pending Official ECI Press Note',
      nomination_deadline: 'Pending',
      scrutiny_date: 'Pending',
      withdrawal_deadline: 'Pending',
      polling_date: 'Due Late 2027',
      counting_date: 'Due Late 2027'
    },
    notes_en: 'The statutory 5-year term of the 15th Gujarat Legislative Assembly expires in December 2027. Official dates, phases, and schedule will be published strictly following official ECI notification. No opinion polls or exit polls published.',
    notes_gu: '૧૫મી ગુજરાત વિધાનસભાની ૫ વર્ષની સત્તાવાર મુદત ડિસેમ્બર ૨૦૨૭માં પૂર્ણ થાય છે. સત્તાવાર તારીખો અને કાર્યક્રમ ચૂંટણી પંચના સત્તાવાર જાહેરનામા મુજબ જ પ્રકાશિત કરવામાં આવશે.',
    silence_period_status: 'inactive',
    silence_period_rules: 'RPA 1951 s.126 & s.126A statutory silence rules will apply during 48-hour window prior to polling close',
    source_id: 'src-eci-notification-2027-pending'
  }
];

saveJSON('elections.json', ELECTIONS_DATA);
console.log(`Saved ${ELECTIONS_DATA.length} elections.`);

// 3. Ensure candidacies and results for Vav Bypoll 2024
const candidacies = loadJSON('candidacies.json');
const results = loadJSON('results.json');
const candMap = new Map(candidacies.map(c => [c.candidacy_id, c]));
const resMap = new Map(results.map(r => [r.result_id, r]));

const VAV_CANDIDATES = [
  {
    candId: 'cand-vav-2024-swarupji',
    personId: 'p-swarupji-thakor',
    partyId: 'party-bjp',
    votes: 93240,
    pct: 42.54,
    rank: 1,
    isWinner: true,
    margin: 2465
  },
  {
    candId: 'cand-vav-2024-gulabsinh',
    personId: 'p-mla-160',
    partyId: 'party-inc',
    votes: 90775,
    pct: 41.41,
    rank: 2,
    isWinner: false,
    margin: null
  },
  {
    candId: 'cand-vav-2024-mavji',
    personId: 'p-mavji-desai',
    partyId: 'party-ind',
    votes: 27850,
    pct: 12.71,
    rank: 3,
    isWinner: false,
    margin: null
  }
];

for (const vc of VAV_CANDIDATES) {
  if (!candMap.has(vc.candId)) {
    const cand = {
      candidacy_id: vc.candId,
      election_id: 'elec-vs-2024-ac7',
      person_id: vc.personId,
      party_id: vc.partyId,
      constituency_id: 'ac-7',
      is_independent: vc.partyId === 'party-ind',
      symbol_name: vc.partyId === 'party-bjp' ? 'Lotus' : vc.partyId === 'party-inc' ? 'Hand' : 'Kite',
      source_id: 'src-eci-vav-bypoll-2024'
    };
    candidacies.push(cand);
    candMap.set(vc.candId, cand);
  }

  const resId = `res-${vc.candId}`;
  if (!resMap.has(resId)) {
    const res = {
      result_id: resId,
      candidacy_id: vc.candId,
      votes_received: vc.votes,
      vote_share_pct: vc.pct,
      rank: vc.rank,
      is_winner: vc.isWinner,
      margin: vc.margin,
      deposit_forfeited: vc.pct < 16.66,
      swing_pct: 0,
      is_incumbent: false,
      is_turncoat: false,
      source_id: 'src-eci-vav-bypoll-2024'
    };
    results.push(res);
    resMap.set(resId, res);
  }
}

saveJSON('candidacies.json', candidacies);
saveJSON('results.json', results);
console.log(`Saved ${candidacies.length} candidacies and ${results.length} results.`);
