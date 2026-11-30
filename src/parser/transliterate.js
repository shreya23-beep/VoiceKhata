// Transliteration and phonetic matching for Indian names across English, Hindi (Devanagari), and Kannada scripts.

const DEVANAGARI_MAP = {
  // Vowels & Matras
  '\u0905': 'a', '\u0906': 'aa', '\u0907': 'i', '\u0908': 'ee', '\u0909': 'u', '\u090A': 'oo',
  '\u090B': 'ri', '\u090F': 'e', '\u0910': 'ai', '\u0913': 'o', '\u0914': 'au',
  '\u093E': 'a', '\u093F': 'i', '\u0940': 'ee', '\u0941': 'u', '\u0942': 'oo',
  '\u0943': 'ri', '\u0947': 'e', '\u0948': 'ai', '\u094B': 'o', '\u094C': 'au',
  '\u0902': 'n', '\u0901': 'n', '\u0903': 'h', '\u094D': '', // virama suppresses inherent vowel
  // Consonants
  '\u0915': 'k', '\u0916': 'kh', '\u0917': 'g', '\u0918': 'gh', '\u0919': 'ng',
  '\u091A': 'ch', '\u091B': 'chh', '\u091C': 'j', '\u091D': 'jh', '\u091E': 'ny',
  '\u091F': 't', '\u0920': 'th', '\u0921': 'd', '\u0922': 'dh', '\u0923': 'n',
  '\u0924': 't', '\u0925': 'th', '\u0926': 'd', '\u0927': 'dh', '\u0928': 'n',
  '\u092A': 'p', '\u092B': 'ph', '\u092C': 'b', '\u092D': 'bh', '\u092E': 'm',
  '\u092F': 'y', '\u0930': 'r', '\u0932': 'l', '\u0935': 'v',
  '\u0936': 'sh', '\u0937': 'sh', '\u0938': 's', '\u0939': 'h',
  '\u0958': 'q', '\u0959': 'kh', '\u095A': 'gh', '\u095B': 'z', '\u095C': 'd', '\u095D': 'dh', '\u095E': 'f',
  // Digits
  '\u0966': '0', '\u0967': '1', '\u0968': '2', '\u0969': '3', '\u096A': '4',
  '\u096B': '5', '\u096C': '6', '\u096D': '7', '\u096E': '8', '\u096F': '9',
};

const KANNADA_MAP = {
  // Vowels & Matras
  '\u0C85': 'a', '\u0C86': 'aa', '\u0C87': 'i', '\u0C88': 'ee', '\u0C89': 'u', '\u0C8A': 'oo',
  '\u0C8B': 'ri', '\u0C8E': 'e', '\u0C8F': 'e', '\u0C90': 'ai', '\u0C92': 'o', '\u0C93': 'o', '\u0C94': 'au',
  '\u0CBE': 'a', '\u0CBF': 'i', '\u0CC0': 'ee', '\u0CC1': 'u', '\u0CC2': 'oo',
  '\u0CC3': 'ri', '\u0CC6': 'e', '\u0CC7': 'e', '\u0CC8': 'ai', '\u0CCA': 'o', '\u0CCB': 'o', '\u0CCC': 'au',
  '\u0C82': 'm', '\u0C83': 'h', '\u0CCD': '',
  // Consonants
  '\u0C95': 'k', '\u0C96': 'kh', '\u0C97': 'g', '\u0C98': 'gh', '\u0C99': 'ng',
  '\u0C9A': 'ch', '\u0C9B': 'chh', '\u0C9C': 'j', '\u0C9D': 'jh', '\u0C9E': 'ny',
  '\u0C9F': 't', '\u0CA0': 'th', '\u0CA1': 'd', '\u0CA2': 'dh', '\u0CA3': 'n',
  '\u0CA4': 't', '\u0CA5': 'th', '\u0CA6': 'd', '\u0CA7': 'dh', '\u0CA8': 'n',
  '\u0CAA': 'p', '\u0CAB': 'ph', '\u0CAC': 'b', '\u0CAD': 'bh', '\u0CAE': 'm',
  '\u0CAF': 'y', '\u0CB0': 'r', '\u0CB1': 'r', '\u0CB2': 'l', '\u0CB3': 'l', '\u0CB5': 'v',
  '\u0CB6': 'sh', '\u0CB7': 'sh', '\u0CB8': 's', '\u0CB9': 'h',
  // Digits
  '\u0CE6': '0', '\u0CE7': '1', '\u0CE8': '2', '\u0CE9': '3', '\u0CEA': '4',
  '\u0CEB': '5', '\u0CEC': '6', '\u0CED': '7', '\u0CEE': '8', '\u0CEF': '9',
};

function isDevanagariConsonant(ch) {
  const code = ch.charCodeAt(0);
  return (code >= 0x0915 && code <= 0x0939) || (code >= 0x0958 && code <= 0x095F);
}

function isDevanagariDependent(ch) {
  const code = ch.charCodeAt(0);
  return (code >= 0x093E && code <= 0x094D) || code === 0x093C;
}

function isKannadaConsonant(ch) {
  const code = ch.charCodeAt(0);
  return code >= 0x0C95 && code <= 0x0CB9;
}

function isKannadaDependent(ch) {
  const code = ch.charCodeAt(0);
  return (code >= 0x0CBE && code <= 0x0CCD) || code === 0x0CBC;
}

/**
 * Transliterates Devanagari and Kannada words/digits into a readable Latin approximation
 * while preserving existing ASCII/Latin text.
 */
export function transliterateToLatin(input = '') {
  if (!input) return '';
  let out = '';
  const chars = Array.from(input);

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1] || '';

    // Handle conjunct ksh (क्ष / ಕ್ಷ)
    if (ch === '\u0915' && next === '\u094D' && chars[i + 2] === '\u0937') {
      out += 'ksh';
      i += 2;
      const after = chars[i + 1] || '';
      if (!isDevanagariDependent(after) && after && !/\s/.test(after)) {
        out += 'a';
      }
      continue;
    }
    if (ch === '\u0C95' && next === '\u0CCD' && chars[i + 2] === '\u0CB7') {
      out += 'ksh';
      i += 2;
      const after = chars[i + 1] || '';
      if (!isKannadaDependent(after) && after && !/\s/.test(after)) {
        out += 'a';
      }
      continue;
    }

    if (DEVANAGARI_MAP[ch] !== undefined) {
      out += DEVANAGARI_MAP[ch];
      if (isDevanagariConsonant(ch) && !isDevanagariDependent(next)) {
        // Add inherent 'a' if followed by another Devanagari letter (not space/end)
        if (next && DEVANAGARI_MAP[next] !== undefined && next !== '\u0902') {
          out += 'a';
        } else if (!next || /\s|[.,?!]/.test(next)) {
          // word-final schwa is usually dropped in Hindi names (रमेश -> ramesh)
        }
      }
      continue;
    }

    if (KANNADA_MAP[ch] !== undefined) {
      out += KANNADA_MAP[ch];
      if (isKannadaConsonant(ch) && !isKannadaDependent(next)) {
        if (next && KANNADA_MAP[next] !== undefined && next !== '\u0C82') {
          out += 'a';
        }
      }
      continue;
    }

    // Ignore nukta / zero-width joiners
    if (ch === '\u093C' || ch === '\u0CBC' || ch === '\u200C' || ch === '\u200D') {
      continue;
    }

    out += ch;
  }

  return out;
}

/**
 * Normalizes Indic-English spelling variations for fuzzy comparison.
 * e.g., "Seetha" / "Sita" / "सीता" -> "sita", "Laxmi" / "Lakshmi" -> "laksmi"
 */
export function phoneticKey(name = '') {
  let s = transliterateToLatin(name).toLowerCase().trim();
  s = s.replace(/[^a-z0-9]/g, '');
  if (!s) return '';

  // Normalize common spelling variations
  s = s
    .replace(/ksh/g, 'x')
    .replace(/sh/g, 's')
    .replace(/chh/g, 'ch')
    .replace(/ph/g, 'f')
    .replace(/zh/g, 'j')
    .replace(/([kgtdpbjc])h/g, '$1') // th->t, dh->d, bh->b, kh->k
    .replace(/aa+/g, 'a')
    .replace(/ee+/g, 'i')
    .replace(/oo+/g, 'u')
    .replace(/e/g, 'i')
    .replace(/w/g, 'v')
    .replace(/z/g, 'j')
    .replace(/(.)\1+/g, '$1'); // collapse double letters

  // In Kannada/South Indian transliterations, trailing 'a' or 'u' is common (Ramesha -> Ramesh)
  if (s.length > 4 && /[au]$/.test(s)) {
    s = s.slice(0, -1);
  }
  return s;
}

export function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

/**
 * Matches a spoken/transcribed name against existing customers,
 * handling script differences and spelling variations.
 */
export function matchCustomerName(rawName, existingCustomers = []) {
  const cleaned = (rawName || '').trim();
  if (!cleaned) return { matchedCustomer: null, displayName: '' };

  const latinCandidate = transliterateToLatin(cleaned).trim();
  const keyCandidate = phoneticKey(cleaned);

  // 1. Exact case-insensitive match
  for (const c of existingCustomers) {
    if (c.name.toLowerCase() === cleaned.toLowerCase() || c.name.toLowerCase() === latinCandidate.toLowerCase()) {
      return { matchedCustomer: c, displayName: c.name };
    }
  }

  // 2. Phonetic key exact or close match
  let best = null;
  let bestScore = 0;

  for (const c of existingCustomers) {
    const custKey = phoneticKey(c.name);
    if (!custKey || !keyCandidate) continue;

    if (custKey === keyCandidate) {
      return { matchedCustomer: c, displayName: c.name };
    }

    const dist = levenshtein(keyCandidate, custKey);
    const maxLen = Math.max(keyCandidate.length, custKey.length);
    const similarity = 1 - dist / maxLen;

    if (similarity > bestScore && (dist <= 2 || similarity >= 0.7)) {
      bestScore = similarity;
      best = c;
    }
  }

  if (best) {
    return { matchedCustomer: best, displayName: best.name };
  }

  // Title-case Latinized or original name for new customer
  const prettySource = /[a-zA-Z]/.test(latinCandidate) ? latinCandidate : cleaned;
  const displayName = prettySource
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

  return { matchedCustomer: null, displayName };
}
