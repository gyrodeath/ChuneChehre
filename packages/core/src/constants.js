// Non-partisan Civic-Tech Platform - ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
// Core Domain Constants and Status Taxonomies

export const LEGAL_STATUS_TAXONOMY = [
  'allegation',   // Media report / formal citizen complaint
  'fir',          // First Information Report registered
  'chargesheet',  // Police/investigating agency filed chargesheet
  'trial',        // Charges framed by court, trial in progress
  'convicted',    // Conviction order issued
  'acquitted',    // Honorably acquitted by court
  'discharged',   // Discharged prior to framing of charges
  'quashed',      // Proceedings quashed by High Court / Supreme Court
  'closed'        // Investigation closed / abated
];

export const RESOLVED_LEGAL_STATUSES = ['acquitted', 'discharged', 'quashed', 'closed'];

export const SOURCE_TYPES = [
  'official_govt',
  'court_record',
  'credible_media',
  'eci',
  'sec',
  'legislative_record',
  'affidavit',
  'gazette',
  'mplads',
  'adr'
];

export const CONFIDENCE_TAGS = [
  'Official record',
  'Court record',
  'Credible media'
];

export const GOVERNANCE_LEVELS = [
  'union_minister',
  'rajya_sabha',
  'lok_sabha',
  'chief_minister',
  'cabinet_minister',
  'vidhan_sabha',
  'municipal_corp',
  'municipality',
  'dist_panchayat',
  'taluka_panchayat',
  'gram_panchayat'
];

export const SUPPORTED_LOCALES = ['gu', 'hi', 'en'];

export const GUJARAT_METRICS = {
  DISTRICTS_COUNT: 34,
  VIDHAN_SABHA_SEATS: 182,
  LOK_SABHA_SEATS: 26,
  RAJYA_SABHA_SEATS: 11,
  MUNICIPAL_CORPS: 17,
  DELIMITATION_VERSION: 'Delimitation Order 2008 (Vidhan Sabha/Lok Sabha); Revenue Dept Gazette Oct 2025 (Vav-Tharad 34th District)',
  BOUNDARIES_LAST_UPDATED: '2025-10-02'
};

// Forbidden fields per Core Principle 5 (Public-role data only)
export const PROHIBITED_ATTRIBUTES = [
  'aadhaar',
  'aadhaar_number',
  'pan_number',
  'pan',
  'personal_phone',
  'home_address',
  'residential_address',
  'family_members',
  'minor_children',
  'health_records',
  'medical_data',
  'private_email'
];
