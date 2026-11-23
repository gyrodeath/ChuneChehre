// ChuneChehre - Multi-Script Search Engine Tests
import { test, describe } from 'node:test';
import assert from 'node:assert';
import { db } from '@chunechehre/database';
import { MultiScriptSearchEngine, detectScript, normalizeText } from '@chunechehre/search';

describe('Multi-Script Search Engine', () => {
  const engine = new MultiScriptSearchEngine(db);
  engine.buildIndex();

  test('Script detection accurately identifies Gujarati, Hindi, and Latin', () => {
    assert.strictEqual(detectScript('ભૂપેન્દ્ર પટેલ'), 'gu');
    assert.strictEqual(detectScript('भूपेंद्र पटेल'), 'hi');
    assert.strictEqual(detectScript('Bhupendra Patel'), 'en');
  });

  test('Finds same representative via Gujarati, Hindi, and English spellings', () => {
    // English search
    const resEn = engine.search('Bhupendra Patel');
    assert(resEn.length > 0, 'Should find Bhupendra Patel via English');
    assert.strictEqual(resEn[0].canonical_name_en, 'Bhupendra Patel');

    // Gujarati script search
    const resGu = engine.search('ભૂપેન્દ્ર પટેલ');
    assert(resGu.length > 0, 'Should find Bhupendra Patel via Gujarati');
    assert.strictEqual(resGu[0].canonical_name_en, 'Bhupendra Patel');

    // Hindi/Devanagari script search
    const resHi = engine.search('भूपेंद्र पटेल');
    assert(resHi.length > 0, 'Should find Bhupendra Patel via Hindi');
    assert.strictEqual(resHi[0].canonical_name_en, 'Bhupendra Patel');
  });

  test('Finds Jignesh Mevani across Gujarati, Hindi, and English', () => {
    const en = engine.search('Jignesh Mevani');
    const gu = engine.search('જીગ્નેશ મેવાણી');
    const hi = engine.search('जिग्नेश मेवाणी');

    assert(en.some(p => p.canonical_name_en === 'Jignesh Mevani'));
    assert(gu.some(p => p.canonical_name_en === 'Jignesh Mevani'));
    assert(hi.some(p => p.canonical_name_en === 'Jignesh Mevani'));
  });

  test('Finds Geniben Thakor across scripts', () => {
    const en = engine.search('Geniben Thakor');
    const gu = engine.search('ગેનીબેન');
    const hi = engine.search('गेनीबेन');

    assert(en.some(p => p.canonical_name_en === 'Geniben Thakor'));
    assert(gu.some(p => p.canonical_name_en === 'Geniben Thakor'));
    assert(hi.some(p => p.canonical_name_en === 'Geniben Thakor'));
  });
});
