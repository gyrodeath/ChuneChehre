// Multi-Script Search Engine for ChuneChehre (Gujarati, Hindi, English + Phonetic Transliteration)

export function detectScript(text) {
  if (!text) return 'en';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu';
  if (/[\u0900-\u097F]/.test(text)) return 'hi';
  return 'en';
}

export function normalizeText(text) {
  if (!text) return '';
  return String(text)
    .toLowerCase()
    .replace(/[\u093C\u0ABC]/g, '') // strip nukta
    .replace(/['"`.,\-()\[\]{}:;!?/\\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Phonetic transliteration table for Gujarati, Devanagari, and common English spelling variants
const GU_TO_LATIN = {
  'અ': 'a', 'આ': 'a', 'ઇ': 'i', 'ઈ': 'i', 'ઉ': 'u', 'ઊ': 'u', 'ઋ': 'r',
  'એ': 'e', 'ઐ': 'ai', 'ઓ': 'o', 'ઔ': 'au', 'ઍ': 'a', 'ઑ': 'o',
  'ક': 'k', 'ખ': 'kh', 'ગ': 'g', 'ઘ': 'gh', 'ઙ': 'n',
  'ચ': 'ch', 'છ': 'chh', 'જ': 'j', 'ઝ': 'jh', 'ઞ': 'n',
  'ટ': 't', 'ઠ': 'th', 'ડ': 'd', 'ઢ': 'dh', 'ણ': 'n',
  'ત': 't', 'થ': 'th', 'દ': 'd', 'ધ': 'dh', 'ન': 'n',
  'પ': 'p', 'ફ': 'f', 'બ': 'b', 'ભ': 'bh', 'મ': 'm',
  'ય': 'y', 'ર': 'r', 'લ': 'l', 'વ': 'v', 'શ': 'sh', 'ષ': 'sh', 'સ': 's', 'હ': 'h', 'ળ': 'l',
  'ા': 'a', 'િ': 'i', 'ી': 'i', 'ુ': 'u', 'ૂ': 'u', 'ૃ': 'r',
  'ે': 'e', 'ૈ': 'ai', 'ો': 'o', 'ૌ': 'au', 'ૅ': 'a', 'ૉ': 'o',
  'ં': 'n', 'ઁ': 'n', 'ઃ': 'h', '્': ''
};

const HI_TO_LATIN = {
  'अ': 'a', 'आ': 'a', 'इ': 'i', 'ई': 'i', 'उ': 'u', 'ऊ': 'u', 'ऋ': 'r',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'ऑ': 'o', 'ऍ': 'a',
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'n',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'n',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n', 'ड़': 'd', 'ढ़': 'dh',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n', 'ऩ': 'n',
  'प': 'p', 'फ': 'f', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h', 'ळ': 'l',
  'क़': 'k', 'ख़': 'kh', 'ग़': 'g', 'ज़': 'j', 'फ़': 'f',
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'r',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ॉ': 'o', 'ॅ': 'a',
  'ं': 'n', 'ँ': 'n', 'ः': 'h', '्': '', '़': ''
};

const VOWEL_SIGNS = new Set([
  'ા', 'િ', 'ી', 'ુ', 'ૂ', 'ૃ', 'ે', 'ૈ', 'ો', 'ૌ', 'ૅ', 'ૉ', '્',
  'ा', 'ि', 'ी', 'ु', 'ू', 'ृ', 'े', 'ै', 'ो', 'ौ', 'ॉ', 'ॅ', '्'
]);

const CONSONANTS = new Set([
  ...'કખગઘઙચછજઝઞટઠડઢણતથદધનપફબભમયરલવશષસહળ',
  ...'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहळड़ढ़क़ख़ग़ज़फ़'
]);

/**
 * Produces both a Latinized transliteration and a vowel-lenient consonantal skeleton
 * so Gujarati, Devanagari, and transliterated English spellings match symmetrically
 * (e.g., चूडासमा <-> चुड़ासमा <-> ચુડાસમા <-> Chudasama).
 */
export function phoneticSkeleton(text) {
  if (!text) return { translit: '', skeleton: '' };
  const chars = Array.from(normalizeText(text));
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const mapped = GU_TO_LATIN[ch] ?? HI_TO_LATIN[ch];
    if (mapped !== undefined) {
      out += mapped;
      // Add implicit schwa 'a' between consecutive consonants that are not at word end or halant
      const next = chars[i + 1];
      if (CONSONANTS.has(ch) && next && next !== ' ' && !VOWEL_SIGNS.has(next)) {
        out += 'a';
      }
    } else {
      out += ch;
    }
  }

  const translit = out
    .replace(/ph/g, 'f')
    .replace(/w/g, 'v')
    .replace(/q/g, 'k')
    .replace(/z/g, 'j')
    .replace(/sh/g, 's')
    .replace(/oo/g, 'u')
    .replace(/ee/g, 'i')
    .replace(/aa/g, 'a')
    .replace(/([a-z])\1+/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  // Consonantal + leading-vowel skeleton makes schwa insertion differences vanish (chudasma == chudasama)
  const skeleton = translit
    .split(' ')
    .filter(Boolean)
    .map(w => w.replace(/(?!^)[aeiou]/g, '').replace(/[nm]([bdfgjkpt])/g, '$1'))
    .join(' ');

  return { translit, skeleton };
}

const PHONETIC_MAP = {
  bhupendra: ['ભૂપેન્દ્ર', 'भूपेंद्र', 'bhupendrabhai'],
  patel: ['પટેલ', 'पटेल'],
  jignesh: ['જીગ્નેશ', 'जिग्नेश'],
  mevani: ['મેવાણી', 'मेवाणी', 'mewani'],
  amit: ['અમિત', 'अमित'],
  shah: ['શાહ', 'शाह'],
  geniben: ['ગેનીબેન', 'गेनीबेन'],
  thakor: ['ઠાકોર', 'ठाकोर', 'thakur'],
  harsh: ['હર્ષ', 'हर्ष'],
  sanghavi: ['સંઘવી', 'संघवी', 'sanghvi'],
  pratibha: ['પ્રતિભા', 'प्रतिभा'],
  jain: ['જૈન', 'जैन'],
  daxesh: ['દક્ષેશ', 'दक्षेश', 'dakshesh'],
  mavani: ['માવાણી', 'मावाणी'],
  himanshu: ['હિમાંશુ', 'हिमांशु'],
  chudasama: ['ચુડાસમા', 'चुड़ासमा', 'चूडासमा'],
  swarupji: ['સ્વરૂપજી', 'स्वरूपजी'],
  shaktisinh: ['શક્તિસિંહ', 'शक्तिसिंह'],
  parshottam: ['પરષોત્તમ', 'परषोत्तम', 'purushottam'],
  rupala: ['રૂપાલા', 'रूपाला'],
  vav: ['વાવ', 'वाव'],
  tharad: ['થરાદ', 'थराद'],
  punsari: ['પુંસરી', 'पुंसरी']
};

export class MultiScriptSearchEngine {
  constructor(db) {
    this.db = db;
    this.index = [];
  }

  buildIndex() {
    this.db.load();
    const people = this.db.listPeople({ limit: 1000 }).items;
    this.index = people.map(person => {
      const searchStrings = [
        person.canonical_name_en,
        person.canonical_name_gu,
        person.canonical_name_hi,
        ...(person.transliterated_names || []),
        person.constituency?.name_en,
        person.constituency?.name_gu,
        person.constituency?.name_hi,
        person.party?.abbreviation,
        person.party?.name_en,
        person.party?.name_gu,
        person.party?.name_hi,
        person.offices?.[0]?.office_name_en,
        person.offices?.[0]?.office_name_gu,
        person.offices?.[0]?.office_name_hi
      ].filter(Boolean);

      const tokens = new Set();
      const skeletons = new Set();
      for (const str of searchStrings) {
        const norm = normalizeText(str);
        if (!norm) continue;
        tokens.add(norm);
        norm.split(' ').forEach(w => { if (w) tokens.add(w); });

        const { translit, skeleton } = phoneticSkeleton(norm);
        if (translit) {
          tokens.add(translit);
          translit.split(' ').forEach(w => { if (w) tokens.add(w); });
        }
        if (skeleton) {
          skeletons.add(skeleton);
          skeleton.split(' ').forEach(w => { if (w) skeletons.add(w); });
        }
      }

      // Expand using curated PHONETIC_MAP as bonus aliases
      for (const [key, variants] of Object.entries(PHONETIC_MAP)) {
        const enLow = normalizeText(person.canonical_name_en);
        if (enLow.includes(key)) {
          variants.forEach(v => tokens.add(normalizeText(v)));
        }
      }

      return {
        person,
        tokens: Array.from(tokens),
        skeletons: Array.from(skeletons),
        fullText: Array.from(tokens).join(' '),
        fullSkeleton: Array.from(skeletons).join(' ')
      };
    });
  }

  search(query, { limit = 50, partyId, level } = {}) {
    if (this.index.length === 0) {
      this.buildIndex();
    }

    if (!query || !query.trim()) {
      return this.db.listPeople({ limit, partyId, level }).items;
    }

    const cleanQ = normalizeText(query);
    const { translit: qTranslit, skeleton: qSkel } = phoneticSkeleton(cleanQ);
    const queryWords = cleanQ.split(' ').filter(Boolean);
    const skelWords = qSkel.split(' ').filter(Boolean);

    const expandedQueries = [cleanQ];
    if (qTranslit && qTranslit !== cleanQ) expandedQueries.push(qTranslit);
    for (const [latin, variants] of Object.entries(PHONETIC_MAP)) {
      if (cleanQ.includes(latin)) {
        variants.forEach(v => expandedQueries.push(normalizeText(v)));
      }
      for (const v of variants) {
        if (cleanQ.includes(normalizeText(v))) {
          expandedQueries.push(latin);
          variants.forEach(other => expandedQueries.push(normalizeText(other)));
        }
      }
    }

    let scored = [];
    for (const entry of this.index) {
      if (level === 'former' && !entry.person.offices.some(o => o.is_current === false)) {
        continue;
      } else if (level && level !== 'former' && !entry.person.offices.some(o => o.level === level && o.is_current)) {
        continue;
      }
      if (partyId && entry.person.party?.party_id !== partyId) {
        continue;
      }

      let score = 0;
      const enNameNorm = normalizeText(entry.person.canonical_name_en);
      const guNameNorm = normalizeText(entry.person.canonical_name_gu);
      const hiNameNorm = normalizeText(entry.person.canonical_name_hi);

      if (enNameNorm === cleanQ || guNameNorm === cleanQ || hiNameNorm === cleanQ) {
        score += 100;
      } else if (enNameNorm.startsWith(cleanQ) || guNameNorm.startsWith(cleanQ) || hiNameNorm.startsWith(cleanQ)) {
        score += 80;
      } else if (entry.fullText.includes(cleanQ)) {
        score += 50;
      } else if (qTranslit && entry.fullText.includes(qTranslit)) {
        score += 45;
      } else if (qSkel && qSkel.length >= 3 && entry.fullSkeleton.includes(qSkel)) {
        score += 40;
      }

      if (score === 0) {
        for (const qVar of expandedQueries) {
          if (qVar && entry.fullText.includes(qVar)) {
            score += 35;
            break;
          }
        }
      }

      if (score === 0 && queryWords.length > 0) {
        let wordMatches = 0;
        for (const w of queryWords) {
          if (w.length >= 2 && entry.fullText.includes(w)) wordMatches++;
        }
        if (wordMatches === queryWords.length) {
          score += 25;
        } else if (skelWords.length > 0) {
          let skelMatches = 0;
          for (const sw of skelWords) {
            if (sw.length >= 2 && entry.fullSkeleton.includes(sw)) skelMatches++;
          }
          if (skelMatches === skelWords.length) score += 22;
        }
      }

      if (score > 0) {
        scored.push({ person: entry.person, score });
      }
    }

    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.person.canonical_name_en.localeCompare(b.person.canonical_name_en);
    });

    const safeLimit = Math.min(1000, Math.max(1, Number.isFinite(+limit) ? parseInt(limit, 10) : 50));
    return scored.slice(0, safeLimit).map(s => s.person);
  }
}
