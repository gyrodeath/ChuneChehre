// Search Engine - ChuneChehre (ચૂંટેલા ચહેરા / चुने चेहरे)
// Multi-script Search Indexer & Query Resolver (Gujarati, Devanagari, Latin)

// Script detection
export function detectScript(text) {
  if (!text) return 'en';
  if (/[\u0A80-\u0AFF]/.test(text)) return 'gu'; // Gujarati unicode block
  if (/[\u0900-\u097F]/.test(text)) return 'hi'; // Devanagari unicode block
  return 'en';
}

// Basic phonetic / transliteration normalization
export function normalizeText(text) {
  if (!text) return '';
  return text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '') // remove diacritics
    .replace(/[.,/#!$%^&*;:{}=\-_`~()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

// Common phonetic mappings between Gujarati, Hindi, and English spellings
const PHONETIC_MAP = {
  // vowels
  'bhupendra': ['ભૂપેન્દ્ર', 'ભુપેન્દ્ર', 'भूपेंद्र', 'bhupendrabhai'],
  'patel': ['પટેલ', 'पटेल'],
  'harsh': ['હર્ષ', 'हर्ष', 'harshbhai'],
  'sanghavi': ['સંઘવી', 'संघवी'],
  'jignesh': ['જીગ્નેશ', 'जिग्नेश', 'jigneshbhai'],
  'mevani': ['મેવાણી', 'मेवाणी', 'mevwani'],
  'geniben': ['ગેનીબેન', 'गेनीबेन', 'geni'],
  'thakor': ['ઠાકોર', 'ठाकोर', 'thakore'],
  'chaitar': ['ચૈતર', 'चैतर'],
  'vasava': ['વસાવા', 'वसावा'],
  'amit': ['અમિત', 'अमित'],
  'shah': ['શાહ', 'शाह'],
  'chavda': ['ચાવડા', 'चावड़ा'],
  'jaishankar': ['જયશંકર', 'जयशंकर'],
  'ghatlodia': ['ઘાટલોડિયા', 'घाटलोडिया'],
  'vadgam': ['વડગામ', 'वडगाम'],
  'banaskantha': ['બનાસકાંઠા', 'बनासकांठा'],
  'gandhinagar': ['ગાંધીનગર', 'गांधीनगर'],
  'ahmedabad': ['અમદાવાદ', 'अहमदाबाद'],
  'surat': ['સુરત', 'सूरत']
};

export class MultiScriptSearchEngine {
  constructor(database) {
    this.db = database;
    this.index = [];
  }

  buildIndex() {
    this.index = [];
    const people = this.db.listPeople({ limit: 1000 }).items;

    for (const p of people) {
      const tokens = new Set();

      // Names across 3 scripts
      const addWords = (str) => {
        if (!str) return;
        const norm = normalizeText(str);
        norm.split(' ').forEach(w => w && tokens.add(w));
      };

      addWords(p.canonical_name_en);
      addWords(p.canonical_name_gu);
      addWords(p.canonical_name_hi);

      if (p.constituency) {
        addWords(p.constituency.name_en);
        addWords(p.constituency.name_gu);
        addWords(p.constituency.name_hi);
      }

      if (p.localBody) {
        addWords(p.localBody.name_en);
        addWords(p.localBody.name_gu);
        addWords(p.localBody.name_hi);
      }

      if (p.ward) {
        addWords(p.ward.name_en);
        addWords(p.ward.name_gu);
        addWords(p.ward.name_hi);
      }

      if (p.party) {
        addWords(p.party.abbreviation);
        addWords(p.party.name_en);
        addWords(p.party.name_gu);
        addWords(p.party.name_hi);
      }

      // Add phonetics
      const enLower = (p.canonical_name_en || '').toLowerCase();
      for (const [key, variants] of Object.entries(PHONETIC_MAP)) {
        if (enLower.includes(key)) {
          variants.forEach(v => tokens.add(normalizeText(v)));
        }
      }

      this.index.push({
        id: p.person_id,
        person: p,
        tokens: Array.from(tokens),
        searchBlob: Array.from(tokens).join(' ')
      });
    }
    return this.index.length;
  }

  search(query, { limit = 20, partyId, level } = {}) {
    if (!this.index.length) {
      this.buildIndex();
    }

    if (!query || !query.trim()) {
      return this.db.listPeople({ limit, partyId, level }).items;
    }

    const cleanQ = normalizeText(query);
    const queryParts = cleanQ.split(' ').filter(Boolean);

    // Expand query with known phonetics across scripts
    const expandedQueries = [cleanQ];
    for (const [latin, variants] of Object.entries(PHONETIC_MAP)) {
      if (cleanQ.includes(latin)) {
        variants.forEach(v => expandedQueries.push(normalizeText(v)));
      }
      for (const v of variants) {
        if (cleanQ.includes(normalizeText(v))) {
          expandedQueries.push(latin);
        }
      }
    }

    const scored = [];

    for (const entry of this.index) {
      const p = entry.person;

      if (partyId && p.party?.party_id !== partyId) continue;
      if (level && !p.offices?.some(o => o.level === level && o.is_current)) continue;

      let score = 0;

      for (const q of expandedQueries) {
        // Exact name match
        if (entry.tokens.includes(q)) {
          score += 50;
        } else if (entry.searchBlob.includes(q)) {
          score += 25;
        }
      }

      // Multi-word partial matches
      for (const part of queryParts) {
        for (const token of entry.tokens) {
          if (token === part) {
            score += 20;
          } else if (token.startsWith(part) || token.includes(part)) {
            score += 10;
          }
        }
      }

      if (score > 0) {
        scored.push({ person: p, score });
      }
    }

    // Sort by relevance score desc, then alphabetical for equal scores
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.person.canonical_name_en.localeCompare(b.person.canonical_name_en);
    });

    return scored.slice(0, limit).map(s => s.person);
  }
}
