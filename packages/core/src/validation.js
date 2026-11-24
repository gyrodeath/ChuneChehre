// Non-partisan Civic-Tech Platform - ChuneChehre
// Data Governance & Principle Enforcement Engine

import {
  LEGAL_STATUS_TAXONOMY,
  RESOLVED_LEGAL_STATUSES,
  CONFIDENCE_TAGS,
  SOURCE_TYPES,
  PROHIBITED_ATTRIBUTES
} from './constants.js';

export class DataGovernanceError extends Error {
  constructor(message, code, details = {}) {
    super(message);
    this.name = 'DataGovernanceError';
    this.code = code;
    this.details = details;
  }
}

/**
 * Enforces Principle 5: Public-role data only.
 * Rejects any payload containing sensitive personal information.
 */
export function auditDataMinimization(data) {
  if (!data || typeof data !== 'object') return true;

  const stack = [data];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const key of Object.keys(current)) {
      const lowerKey = key.toLowerCase();
      for (const prohibited of PROHIBITED_ATTRIBUTES) {
        const isMatch = prohibited === 'pan'
          ? (lowerKey === 'pan' || lowerKey.startsWith('pan_') || lowerKey.endsWith('_pan') || lowerKey.includes('_pan_') || lowerKey === 'pan_card' || lowerKey === 'pancard')
          : (lowerKey === prohibited || lowerKey.includes(prohibited));

        if (isMatch) {
          throw new DataGovernanceError(
            `Violation of Principle 5: Prohibited private field '${key}' detected in data payload.`,
            'ERR_DATA_MINIMIZATION_BREACH',
            { field: key }
          );
        }
      }

      // Check values for possible Aadhaar (12 digits, starts with 2-9) or PAN (5 letters + 4 digits + 1 letter) regex patterns
      const val = current[key];
      if (typeof val === 'string') {
        const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
        if (!isUUID && (/\b[2-9]\d{3}\s?\d{4}\s?\d{4}\b/.test(val) || /\b[2-9]\d{11}\b/.test(val))) {
          throw new DataGovernanceError(
            `Violation of Principle 5: Possible Aadhaar number pattern detected in field '${key}'.`,
            'ERR_AADHAAR_PATTERN_DETECTED',
            { field: key }
          );
        }
        if (!isUUID && /\b[A-Z]{5}[0-9]{4}[A-Z]\b/.test(val)) {
          throw new DataGovernanceError(
            `Violation of Principle 5: Possible PAN number pattern detected in field '${key}'.`,
            'ERR_PAN_PATTERN_DETECTED',
            { field: key }
          );
        }
      } else if (typeof val === 'object' && val !== null) {
        stack.push(val);
      }
    }
  }
  return true;
}

/**
 * Enforces Principle 1: Source-backed.
 * Every published fact must carry an explicit valid source reference.
 */
export function validateSource(source) {
  if (!source) {
    throw new DataGovernanceError(
      'Violation of Principle 1: Fact lacks an associated source record.',
      'ERR_SOURCE_MISSING'
    );
  }
  if (!source.source_id || !source.url || !source.retrieval_date) {
    throw new DataGovernanceError(
      'Violation of Principle 1: Source record must have source_id, url, and retrieval_date.',
      'ERR_SOURCE_INCOMPLETE',
      { source }
    );
  }
  if (!SOURCE_TYPES.includes(source.source_type)) {
    throw new DataGovernanceError(
      `Invalid source_type '${source.source_type}'. Must be one of: ${SOURCE_TYPES.join(', ')}`,
      'ERR_INVALID_SOURCE_TYPE'
    );
  }
  if (!CONFIDENCE_TAGS.includes(source.confidence_tag)) {
    throw new DataGovernanceError(
      `Invalid confidence_tag '${source.confidence_tag}'. Must be one of: ${CONFIDENCE_TAGS.join(', ')}`,
      'ERR_INVALID_CONFIDENCE_TAG'
    );
  }
  return true;
}

/**
 * Enforces Principle 3: Presumption of innocence & 2-person approval.
 */
export function validateLegalCase(caseItem) {
  auditDataMinimization(caseItem);

  if (!LEGAL_STATUS_TAXONOMY.includes(caseItem.current_status)) {
    throw new DataGovernanceError(
      `Violation of Principle 3: Status '${caseItem.current_status}' is not in approved taxonomy: ${LEGAL_STATUS_TAXONOMY.join(', ')}`,
      'ERR_INVALID_LEGAL_STATUS',
      { status: caseItem.current_status }
    );
  }

  // Two-person approval check
  if (!caseItem.approved_by_a || !caseItem.approved_by_b) {
    throw new DataGovernanceError(
      'Security requirement: Legal matters mandate independent two-person editorial approval (approved_by_a and approved_by_b).',
      'ERR_DUAL_APPROVAL_REQUIRED',
      { case_id: caseItem.case_id }
    );
  }

  if (caseItem.approved_by_a === caseItem.approved_by_b) {
    throw new DataGovernanceError(
      'Security requirement: Approver A and Approver B must be distinct individuals.',
      'ERR_IDENTICAL_APPROVERS'
    );
  }

  // Forbid editorial adjectives in description
  const editorialWords = ['scam', 'loot', 'traitor', 'hero', 'corrupt', 'mafia', 'goon', 'bhagwan'];
  const descLower = (caseItem.offence_description || '').toLowerCase();
  for (const word of editorialWords) {
    if (new RegExp(`\\b${word}\\b`, 'i').test(descLower)) {
      throw new DataGovernanceError(
        `Violation of Principle 2 & 3: Editorial adjective or label '${word}' forbidden in case description.`,
        'ERR_EDITORIAL_ADJECTIVE_FORBIDDEN',
        { word }
      );
    }
  }

  return {
    ...caseItem,
    is_resolved: RESOLVED_LEGAL_STATUSES.includes(caseItem.current_status)
  };
}

/**
 * Enforces Principle 4: Balanced record for Achievements.
 */
export function validateAchievement(achievement) {
  auditDataMinimization(achievement);

  if (!achievement.source_id) {
    throw new DataGovernanceError(
      'Violation of Principle 4: Achievements require a verified primary or official record source.',
      'ERR_ACHIEVEMENT_SOURCE_REQUIRED'
    );
  }

  return achievement;
}
