-- ChuneChehre (चुने चेहरे / ચૂંટેલા ચહેરા)
-- Initial Schema Migration: 001_initial_schema.sql
-- State-independent civic representation architecture with Gujarat initial dataset

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 1. SOURCE TABLE (Principle 1: Source-backed. No source, no publication)
CREATE TABLE IF NOT EXISTS source (
    source_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_type TEXT NOT NULL CHECK (source_type IN (
        'official_govt', 'court_record', 'credible_media', 'eci', 'sec',
        'legislative_record', 'affidavit', 'gazette', 'mplads', 'adr'
    )),
    name TEXT NOT NULL,
    url TEXT NOT NULL,
    retrieval_date DATE NOT NULL,
    confidence_tag TEXT NOT NULL CHECK (confidence_tag IN (
        'Official record', 'Court record', 'Credible media'
    )),
    is_live BOOLEAN NOT NULL DEFAULT true,
    archive_url TEXT,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_source_confidence ON source(confidence_tag);
CREATE INDEX idx_source_type ON source(source_type);

-- 2. PERSON TABLE (Principle 5: Public-role data only. NO personal phones, Aadhaar/PAN, family, health)
CREATE TABLE IF NOT EXISTS person (
    person_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    canonical_name_en TEXT NOT NULL,
    canonical_name_gu TEXT NOT NULL,
    canonical_name_hi TEXT NOT NULL,
    gender TEXT CHECK (gender IN ('M', 'F', 'O', 'U')),
    dob_year SMALLINT,
    photo_url TEXT,
    photo_source_id UUID REFERENCES source(source_id),
    is_active BOOLEAN NOT NULL DEFAULT true,
    review_notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_person_names ON person(canonical_name_en, canonical_name_gu, canonical_name_hi);

-- 3. ENTITY NAME (Multi-script name storage for search)
CREATE TABLE IF NOT EXISTS entity_name (
    name_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id UUID NOT NULL REFERENCES person(person_id) ON DELETE CASCADE,
    script TEXT NOT NULL CHECK (script IN ('gu', 'hi', 'en', 'transliteration')),
    value TEXT NOT NULL,
    is_official BOOLEAN NOT NULL DEFAULT false,
    source_id UUID REFERENCES source(source_id)
);

CREATE INDEX idx_entity_name_lookup ON entity_name(value, script);

-- 4. PARTY TABLE
CREATE TABLE IF NOT EXISTS party (
    party_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name_en TEXT NOT NULL,
    name_gu TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    abbreviation TEXT NOT NULL,
    founded_year SMALLINT,
    official_symbol_url TEXT,
    is_national BOOLEAN NOT NULL DEFAULT false,
    is_state BOOLEAN NOT NULL DEFAULT false,
    is_registered BOOLEAN NOT NULL DEFAULT true,
    source_id UUID REFERENCES source(source_id)
);

CREATE INDEX idx_party_abbreviation ON party(abbreviation);

-- 5. PARTY MEMBERSHIP (Tracks party history and turncoats)
CREATE TABLE IF NOT EXISTS party_membership (
    membership_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id UUID NOT NULL REFERENCES person(person_id) ON DELETE CASCADE,
    party_id UUID NOT NULL REFERENCES party(party_id),
    joined_date DATE,
    left_date DATE,
    is_current BOOLEAN NOT NULL DEFAULT false,
    source_id UUID NOT NULL REFERENCES source(source_id)
);

CREATE INDEX idx_membership_person ON party_membership(person_id);

-- 6. ADMIN UNIT (Districts, Talukas, Villages, Wards - versioned by gazette)
CREATE TABLE IF NOT EXISTS admin_unit (
    unit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    state_code CHAR(2) NOT NULL DEFAULT 'GJ',
    unit_type TEXT NOT NULL CHECK (unit_type IN ('district', 'taluka', 'village', 'ward')),
    name_en TEXT NOT NULL,
    name_gu TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    parent_id UUID REFERENCES admin_unit(unit_id),
    valid_from DATE NOT NULL,
    valid_to DATE,
    gazette_ref TEXT,
    gazette_url TEXT,
    geom GEOMETRY(MULTIPOLYGON, 4326),
    source_id UUID REFERENCES source(source_id),
    discrepancy_note TEXT
);

CREATE INDEX idx_admin_unit_state_type ON admin_unit(state_code, unit_type);
CREATE INDEX idx_admin_unit_parent ON admin_unit(parent_id);

-- 7. CONSTITUENCY (Assembly, Parliamentary, and Local Delimitation)
CREATE TABLE IF NOT EXISTS constituency (
    constituency_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    state_code CHAR(2) NOT NULL DEFAULT 'GJ',
    level TEXT NOT NULL CHECK (level IN (
        'vidhan_sabha', 'lok_sabha', 'rajya_sabha', 'municipal_corp',
        'municipality', 'dist_panchayat', 'taluka_panchayat', 'gram_panchayat'
    )),
    name_en TEXT NOT NULL,
    name_gu TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    number SMALLINT,
    reservation_type TEXT NOT NULL DEFAULT 'GEN' CHECK (reservation_type IN ('GEN', 'SC', 'ST', 'OBC')),
    admin_unit_id UUID REFERENCES admin_unit(unit_id),
    delimitation_order TEXT,
    valid_from DATE NOT NULL,
    valid_to DATE,
    source_id UUID REFERENCES source(source_id)
);

CREATE INDEX idx_constituency_level_state ON constituency(state_code, level, number);

-- 8. LOCAL BODY (Municipal corporations, municipalities, panchayats)
CREATE TABLE IF NOT EXISTS local_body (
    local_body_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    state_code CHAR(2) NOT NULL DEFAULT 'GJ',
    body_type TEXT NOT NULL CHECK (body_type IN (
        'municipal_corp', 'municipality', 'nagar_panchayat',
        'dist_panchayat', 'taluka_panchayat', 'gram_panchayat'
    )),
    name_en TEXT NOT NULL,
    name_gu TEXT NOT NULL,
    name_hi TEXT NOT NULL,
    admin_unit_id UUID REFERENCES admin_unit(unit_id),
    established_on DATE,
    gazette_ref TEXT,
    valid_from DATE,
    valid_to DATE,
    source_id UUID REFERENCES source(source_id)
);

-- 9. OFFICE HELD
CREATE TABLE IF NOT EXISTS office_held (
    office_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id UUID NOT NULL REFERENCES person(person_id) ON DELETE CASCADE,
    office_name_en TEXT NOT NULL,
    office_name_gu TEXT NOT NULL,
    office_name_hi TEXT NOT NULL,
    level TEXT NOT NULL,
    term_start DATE NOT NULL,
    term_end DATE,
    is_current BOOLEAN NOT NULL DEFAULT false,
    constituency_id UUID REFERENCES constituency(constituency_id),
    portfolio TEXT,
    source_id UUID NOT NULL REFERENCES source(source_id)
);

CREATE INDEX idx_office_person ON office_held(person_id);
CREATE INDEX idx_office_current ON office_held(is_current);

-- 10. ELECTION
CREATE TABLE IF NOT EXISTS election (
    election_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    state_code CHAR(2) NOT NULL DEFAULT 'GJ',
    election_type TEXT NOT NULL CHECK (election_type IN (
        'vidhan_sabha', 'lok_sabha', 'rajya_sabha', 'bypolls', 'municipal', 'panchayat', 'ward'
    )),
    constituency_id UUID REFERENCES constituency(constituency_id),
    local_body_id UUID REFERENCES local_body(local_body_id),
    election_year SMALLINT NOT NULL,
    notification_date DATE,
    nomination_last_date DATE,
    scrutiny_date DATE,
    withdrawal_date DATE,
    polling_date DATE,
    counting_date DATE,
    phase SMALLINT,
    total_voters INTEGER,
    total_votes_polled INTEGER,
    nota_votes INTEGER,
    turnout_pct NUMERIC(5, 2),
    source_id UUID NOT NULL REFERENCES source(source_id)
);

CREATE INDEX idx_election_type_year ON election(election_type, election_year);

-- 11. CANDIDACY
CREATE TABLE IF NOT EXISTS candidacy (
    candidacy_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    election_id UUID NOT NULL REFERENCES election(election_id),
    person_id UUID NOT NULL REFERENCES person(person_id),
    party_id UUID NOT NULL REFERENCES party(party_id),
    constituency_id UUID NOT NULL REFERENCES constituency(constituency_id),
    is_independent BOOLEAN NOT NULL DEFAULT false,
    symbol_name TEXT,
    source_id UUID NOT NULL REFERENCES source(source_id)
);

CREATE INDEX idx_candidacy_election ON candidacy(election_id);
CREATE INDEX idx_candidacy_person ON candidacy(person_id);

-- 12. RESULT
CREATE TABLE IF NOT EXISTS result (
    result_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidacy_id UUID NOT NULL UNIQUE REFERENCES candidacy(candidacy_id) ON DELETE CASCADE,
    votes_received INTEGER NOT NULL,
    vote_share_pct NUMERIC(5, 2) NOT NULL,
    rank SMALLINT NOT NULL,
    is_winner BOOLEAN NOT NULL DEFAULT false,
    margin INTEGER,
    deposit_forfeited BOOLEAN NOT NULL DEFAULT false,
    swing_pct NUMERIC(5, 2),
    is_incumbent BOOLEAN NOT NULL DEFAULT false,
    is_turncoat BOOLEAN NOT NULL DEFAULT false,
    source_id UUID NOT NULL REFERENCES source(source_id)
);

CREATE INDEX idx_result_winner ON result(is_winner);

-- 13. AFFIDAVIT SNAPSHOT (Form 26 statutory disclosures)
CREATE TABLE IF NOT EXISTS affidavit_snapshot (
    affidavit_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id UUID NOT NULL REFERENCES person(person_id),
    election_id UUID NOT NULL REFERENCES election(election_id),
    declared_assets JSONB NOT NULL DEFAULT '{}'::jsonb,
    declared_liabilities JSONB NOT NULL DEFAULT '{}'::jsonb,
    declared_income JSONB NOT NULL DEFAULT '{}'::jsonb,
    education_level TEXT,
    education_detail TEXT,
    declared_cases JSONB NOT NULL DEFAULT '[]'::jsonb,
    affidavit_url TEXT NOT NULL,
    filed_date DATE,
    source_id UUID NOT NULL REFERENCES source(source_id)
);

CREATE INDEX idx_affidavit_person ON affidavit_snapshot(person_id);

-- 14. LEGAL CASE (Principle 3: Presumption of innocence, strict status taxonomy, 2-person approval)
CREATE TABLE IF NOT EXISTS legal_case (
    case_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id UUID NOT NULL REFERENCES person(person_id) ON DELETE CASCADE,
    case_ref TEXT NOT NULL,
    court TEXT NOT NULL,
    current_status TEXT NOT NULL CHECK (current_status IN (
        'allegation', 'fir', 'chargesheet', 'trial',
        'convicted', 'acquitted', 'discharged', 'quashed', 'closed'
    )),
    offence_description TEXT NOT NULL,
    approved_by_a UUID NOT NULL,
    approved_by_b UUID NOT NULL,
    approved_at TIMESTAMPTZ NOT NULL,
    is_resolved BOOLEAN GENERATED ALWAYS AS (
        current_status IN ('acquitted', 'discharged', 'quashed', 'closed')
    ) STORED,
    source_id UUID NOT NULL REFERENCES source(source_id)
);

CREATE INDEX idx_legal_case_person ON legal_case(person_id);
CREATE INDEX idx_legal_case_status ON legal_case(current_status);

-- 15. LEGAL CASE STATUS HISTORY
CREATE TABLE IF NOT EXISTS legal_case_status_history (
    history_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    case_id UUID NOT NULL REFERENCES legal_case(case_id) ON DELETE CASCADE,
    status TEXT NOT NULL,
    status_date DATE NOT NULL,
    source_id UUID NOT NULL REFERENCES source(source_id),
    entered_by UUID NOT NULL,
    entered_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 16. ACHIEVEMENT (Principle 4: Balanced record with verified sources)
CREATE TABLE IF NOT EXISTS achievement (
    achievement_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id UUID NOT NULL REFERENCES person(person_id) ON DELETE CASCADE,
    title_en TEXT NOT NULL,
    title_gu TEXT NOT NULL,
    title_hi TEXT NOT NULL,
    description_en TEXT NOT NULL,
    description_gu TEXT NOT NULL,
    description_hi TEXT NOT NULL,
    date_from DATE,
    date_to DATE,
    verification_status TEXT NOT NULL DEFAULT 'approved' CHECK (
        verification_status IN ('pending_review', 'approved', 'rejected')
    ),
    source_id UUID NOT NULL REFERENCES source(source_id)
);

CREATE INDEX idx_achievement_person ON achievement(person_id);

-- 17. LEGISLATIVE ACTIVITY
CREATE TABLE IF NOT EXISTS legislative_activity (
    activity_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    person_id UUID NOT NULL REFERENCES person(person_id) ON DELETE CASCADE,
    activity_type TEXT NOT NULL CHECK (activity_type IN (
        'attendance', 'question', 'debate', 'bill', 'committee', 'mplads'
    )),
    session TEXT,
    date DATE,
    detail JSONB NOT NULL DEFAULT '{}'::jsonb,
    source_id UUID NOT NULL REFERENCES source(source_id)
);

CREATE INDEX idx_activity_person ON legislative_activity(person_id);

-- 18. CORRECTION & RIGHT OF REPLY (Feature F6)
CREATE TABLE IF NOT EXISTS correction (
    correction_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_table TEXT NOT NULL,
    target_id UUID NOT NULL,
    submitted_by TEXT,
    contact_email_hash TEXT,
    submission_type TEXT NOT NULL CHECK (submission_type IN (
        'error_report', 'source_submission', 'right_of_reply'
    )),
    message TEXT NOT NULL,
    reply_text TEXT,
    reply_evidence_url TEXT,
    status TEXT NOT NULL DEFAULT 'received' CHECK (status IN (
        'received', 'under_review', 'actioned', 'rejected'
    )),
    actioned_at TIMESTAMPTZ,
    actioned_by UUID,
    is_public BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 19. CHANGE LOG (Public transparency log)
CREATE TABLE IF NOT EXISTS change_log (
    log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    target_table TEXT NOT NULL,
    target_id UUID NOT NULL,
    change_type TEXT NOT NULL CHECK (change_type IN ('create', 'update', 'delete')),
    old_value JSONB,
    new_value JSONB,
    changed_by UUID NOT NULL,
    changed_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    reason TEXT NOT NULL
);

-- 20. INGESTION RUN & QUALITY AUDIT
CREATE TABLE IF NOT EXISTS ingestion_run (
    run_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID REFERENCES source(source_id),
    started_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    finished_at TIMESTAMPTZ,
    status TEXT NOT NULL CHECK (status IN ('running', 'completed', 'failed')),
    records_fetched INTEGER NOT NULL DEFAULT 0,
    records_inserted INTEGER NOT NULL DEFAULT 0,
    records_updated INTEGER NOT NULL DEFAULT 0,
    records_rejected INTEGER NOT NULL DEFAULT 0,
    error_log JSONB NOT NULL DEFAULT '[]'::jsonb,
    quality_report JSONB NOT NULL DEFAULT '{}'::jsonb
);
