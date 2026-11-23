// ChuneChehre - Governance & Principle Tests
import { test, describe } from 'node:test';
import assert from 'node:assert';
import {
  auditDataMinimization,
  validateSource,
  validateLegalCase,
  validateAchievement,
  DataGovernanceError
} from '@chunechehre/core';

describe('Data Governance & Core Principles', () => {
  test('Principle 1: rejects fact without source', () => {
    assert.throws(() => {
      validateSource(null);
    }, /Violation of Principle 1: Fact lacks an associated source record/);
  });

  test('Principle 1: requires valid confidence tag', () => {
    assert.throws(() => {
      validateSource({
        source_id: 's1',
        url: 'https://example.com',
        retrieval_date: '2026-11-20',
        source_type: 'eci',
        confidence_tag: 'Unverified blog'
      });
    }, /Invalid confidence_tag/);
  });

  test('Principle 3: rejects legal case without 2-person approval', () => {
    assert.throws(() => {
      validateLegalCase({
        case_id: 'c1',
        current_status: 'trial',
        offence_description: 'Alleged election rally dispute',
        approved_by_a: '00000000-0000-0000-0000-000000000001',
        approved_by_b: null // Missing approver B
      });
    }, /two-person editorial approval/i);
  });

  test('Principle 3: rejects legal case with identical approver A and B', () => {
    assert.throws(() => {
      validateLegalCase({
        case_id: 'c1',
        current_status: 'trial',
        offence_description: 'Alleged election rally dispute',
        approved_by_a: '00000000-0000-0000-0000-000000000001',
        approved_by_b: '00000000-0000-0000-0000-000000000001'
      });
    }, /Approver A and Approver B must be distinct individuals/);
  });

  test('Principle 3: forbids editorial adjectives like "scam" or "corrupt"', () => {
    assert.throws(() => {
      validateLegalCase({
        case_id: 'c1',
        current_status: 'trial',
        offence_description: 'Involvement in a massive land scam',
        approved_by_a: '00000000-0000-0000-0000-000000000001',
        approved_by_b: '00000000-0000-0000-0000-000000000002'
      });
    }, /Editorial adjective or label 'scam' forbidden/);
  });

  test('Principle 5: rejects payload containing private phone or address', () => {
    assert.throws(() => {
      auditDataMinimization({
        name: 'Test Politician',
        home_address: '123 Private Street, Ahmedabad'
      });
    }, /Prohibited private field 'home_address'/);
  });

  test('Principle 5: detects Aadhaar or PAN patterns in data', () => {
    assert.throws(() => {
      auditDataMinimization({
        notes: 'Aadhaar reference 2345 6789 0123 provided'
      });
    }, /Aadhaar number pattern detected/);

    assert.throws(() => {
      auditDataMinimization({
        notes: 'PAN number ABCDE1234F provided'
      });
    }, /PAN number pattern detected/);
  });
});
