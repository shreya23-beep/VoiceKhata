import { matchCustomerName, transliterateToLatin } from './transliterate';

// ============================================================================
// LLM PLUG-IN POINT
// ============================================================================
// By default, VoiceKhata runs 100% offline using the deterministic rule-based
// parser (`parseWithRules`) so no API key or paid service is required.
//
// To plug in an LLM later (e.g., Gemini Flash / OpenAI / local SLM):
// 1. Implement `llmParserAdapter(transcript, context)` returning the same shape:
//    {
//      intent: 'credit' | 'payment' | 'balance' | 'summary' | 'clarify' | 'unknown',
//      customerName?: string,
//      amount?: number,
//      type?: 'credit' | 'payment',
//      missing?: 'name' | 'amount' | 'type' | null,
//      source: 'llm' | 'rules'
//    }
// 2. Pass it into `parseSpeech(transcript, context, llmParserAdapter)` or set
//    `activeLLMParser` below. If the LLM call fails or times out, `parseSpeech`
//    automatically falls back to `parseWithRules`.
// ============================================================================

let activeLLMParser = null;

export function registerLLMParser(fn) {
  activeLLMParser = typeof fn === 'function' ? fn : null;
}

const CONFIRM_PATTERNS = [
  'haan', 'ha', 'han', 'haanji', 'hanji', 'haaji', 'yes', 'yeah', 'yep', 'yup',
  'ok', 'okay', 'confirm', 'confirmed', 'save', 'save karo', 'theek hai', 'thik hai',
  'sahi hai', 'houdu', 'howdu', 'haudu', 'howd', 'sari', 'maadu', 'madu',
  'हाँ', 'हां', 'हा', 'जी', 'ठीक है', 'सही है', 'सेव करो', 'यस', 'ओके', 'हूं', 'हूँ',
  'ಹೌದು', 'ಸರಿ', 'ಮಾಡು', 'ಉಳಿಸಿ', 'ಯಸ್', 'ಎಸ್', 'ಓಕೆ', 'ಹೂಂ',
];

const REJECT_PATTERNS = [
  'nahi', 'nahin', 'na', 'no', 'nope', 'cancel', 'galat', 'mat karo', 'band karo',
  'beda', 'byada', 'illa', 'रद्द', 'नहीं', 'गलत', 'मत करो',
  'ಬೇಡ', 'ಇಲ್ಲ', 'ರದ್ದು',
];

const SUMMARY_KEYWORDS = [
  'aaj ka hisaab', 'aaj ka hisab', 'aaj ki bikri', 'aaj ka lekka', 'aaj ka total',
  'hisaab dikhao', 'hisab dikhao', 'daily summary', 'today summary', 'todays summary',
  "today's summary", 'open summary', 'show summary', 'ivattina hisaab', 'ivattina hisab',
  'ivattina lekka', 'indina lekka', 'lekka torisu', 'today report', 'summary',
  'आज का हिसाब', 'हिसाब दिखाओ', 'आज की बिक्री',
  'ಇವತ್ತಿನ ಲೆಕ್ಕ', 'ಇವತ್ತಿನ ಹಿಸಾಬ್', 'ಲೆಕ್ಕ ತೋರಿಸು', 'ಇಂದಿನ ಲೆಕ್ಕ',
];

const BALANCE_STRONG_PHRASES = [
  'kitna baaki', 'kitna baki', 'kitne baaki', 'kitne baki', 'baaki hai', 'baki hai',
  'kitna dena', 'kitna lena', 'ka hisaab', 'ka hisab', 'eshtu baaki', 'eshtu baki',
  'baaki eshtu', 'baki eshtu', 'baaki ide', 'baki ide', 'eshtu kodabeku', 'kodabeku',
  'how much', 'balance', 'what is balance', 'check balance', 'owe', 'owes',
  'कितना बाकी', 'बाकी है', 'हिसाब', 'ಬಾಕಿ ಎಷ್ಟು', 'ಎಷ್ಟು ಬಾಕಿ', 'ಬಾಕಿ ಇದೆ',
];

const CREDIT_KEYWORDS = [
  'udhaar', 'udhar', 'udhaara', 'udhara', 'udari', 'saala', 'sala',
  'credit', 'borrow', 'borrowed', 'took', 'taken', 'likho', 'likh', 'chadhana',
  'likh do', 'debit', 'due',
  'उधार', 'उधर', 'उधारा', 'लिखो', 'लिख दो',
  'ಉದಾರ', 'ಉಧಾರ', 'ಸಾಲ', 'ಬರೆ',
];

const PAYMENT_KEYWORDS = [
  'de diye', 'de diya', 'de di', 'diya', 'diye', 'di', 'mile', 'mila', 'mili',
  'jama', 'wapas', 'vasool', 'vasooli', 'paid', 'pay', 'payment', 'received',
  'receive', 'gave', 'given', 'settled', 'settle', 'clear', 'cleared', 'returned',
  'return', 'cash given', 'kottaru', 'kottidru', 'kodidru', 'kottidale', 'kottiddare',
  'kottalu', 'kotta', 'bantu', 'bandide', 'pavati',
  'दे दिए', 'दिया', 'दिए', 'मिले', 'मिला', 'जमा', 'वापस', 'वसूल',
  'ಕೊಟ್ಟರು', 'ಕೊಟ್ಟಿದ್ದಾರೆ', 'ಕೊಟ್ಟಳು', 'ಕೊಟ್ಟ', 'ಬಂತು', 'ಬಂದಿದೆ', 'ಜಮಾ', 'ಪಾವತಿ',
];

const STOP_WORDS = new Set([
  // English fillers & prepositions
  'for', 'to', 'from', 'by', 'of', 'the', 'a', 'an', 'in', 'on', 'at', 'is', 'are',
  'was', 'were', 'has', 'have', 'had', 'please', 'add', 'record', 'entry', 'put',
  'log', 'enter', 'give', 'gave', 'take', 'took', 'get', 'got', 'check', 'show',
  'tell', 'me', 'how', 'much', 'does', 'do', 'did', 'what', 'whats', 'name', 'customer',
  'amount', 'rupees', 'rupee', 'rs', 'inr', 'money', 'cash', 'change', 'make', 'it',
  'today', 'todays', 'aaj', 'ka', 'ki', 'ke', 'ko', 'ne', 'se', 'mein', 'me', 'hai',
  'hain', 'ho', 'karo', 'kardo', 'kar', 'do', 'rupaye', 'rupay', 'rupaiya', 'ji',
  'bhai', 'sir', 'madam', 'sahab', 'saab', 'kitna', 'kitne', 'baaki', 'baki', 'hisaab',
  'hisab', 'dena', 'lena', 'udhaar', 'udhar', 'udhaara', 'udhara', 'saala', 'sala',
  'credit', 'payment', 'paid', 'received', 'receive', 'jama', 'wapas', 'vasool',
  'de', 'diye', 'diya', 'di', 'mile', 'mila', 'mili', 'likho', 'likh', 'balance',
  'owe', 'owes', 'settled', 'clear', 'cleared', 'returned', 'return',
  // Kannada fillers & postpositions
  'ge', 'ige', 'du', 'inda', 'avaru', 'avare', 'avarige', 'avarinda', 'eshtu', 'estu',
  'ide', 'idhe', 'kodabeku', 'kottaru', 'kottidru', 'kodidru', 'kottidale', 'kottiddare',
  'kottide', 'kottalu', 'kotta', 'bantu', 'bandide', 'lekka', 'roopayi', 'rupai',
  'anna', 'akka', 'ivattu', 'ivattina', 'indina', 'pavati', 'madu',
]);

const WORD_NUMBERS = {
  // English
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90,
  // Hindi (Romanized)
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, panch: 5, paanch: 5, chhe: 6, saat: 7, aath: 8, nau: 9,
  das: 10, bees: 20, tees: 30, chalis: 40, pachas: 50, pachaas: 50, saath: 60, sattar: 70, assi: 80, nabbe: 90,
  // Kannada (Romanized)
  ondu: 1, eradu: 2, mooru: 3, naalku: 4, aidu: 5, aaru: 6, elu: 7, entu: 8, ombattu: 9,
  hattu: 10, ippattu: 20, muvattu: 30, nalavattu: 40, ivattu: 50, aivattu: 50, aravattu: 60, eppattu: 70, embattu: 80, tombattu: 90,
};

const MULTIPLIER_NUMBERS = {
  hundred: 100,
  sau: 100,
  so: 100,
  nooru: 100,
  thousand: 1000,
  hazar: 1000,
  hazaar: 1000,
  saavira: 1000,
};

const COMPOUND_NUMBERS = {
  'dedh sau': 150,
  'dhai sau': 250,
  'sawa sau': 125,
  innooru: 200,
  munnooru: 300,
  naalnooru: 400,
  aidnooru: 500,
  aarnooru: 600,
  elnooru: 700,
  entnooru: 800,
};

function normalizeDigits(text) {
  // Convert Devanagari (0966-096F) and Kannada (0CE6-0CEF) digits to ASCII
  return text.replace(/[\u0966-\u096F\u0CE6-\u0CEF]/g, (ch) => {
    const code = ch.charCodeAt(0);
    if (code >= 0x0966 && code <= 0x096F) return String(code - 0x0966);
    return String(code - 0x0CE6);
  });
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsAnyPhrase(haystackLower, phrases) {
  for (const p of phrases) {
    if (/^[a-z0-9\s']+$/i.test(p)) {
      const re = new RegExp(`(^|\\s|[^a-z0-9])${escapeRegex(p)}($|\\s|[^a-z0-9])`, 'i');
      if (re.test(haystackLower)) return true;
    } else if (haystackLower.includes(p)) {
      return true;
    }
  }
  return false;
}

/**
 * Extracts a numeric amount from digits (₹200, 1,500, 150.50) or spoken number words.
 */
export function extractAmount(rawText) {
  const normalized = normalizeDigits(rawText || '');

  // 1. Direct digit match (handles commas like 1,200)
  const digitMatch = normalized.match(/(?:₹|rs\.?|inr)?\s*(\d{1,3}(?:,\d{2,3})*(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/i);
  if (digitMatch) {
    const num = parseFloat(digitMatch[1].replace(/,/g, ''));
    if (Number.isFinite(num) && num > 0) {
      return { amount: Math.round(num), matchedText: digitMatch[0] };
    }
  }

  // 2. Spoken compound phrases (e.g. "dedh sau", "innooru", "two hundred")
  const latin = transliterateToLatin(normalized).toLowerCase();
  for (const [phrase, val] of Object.entries(COMPOUND_NUMBERS)) {
    const re = new RegExp(`\\b${escapeRegex(phrase)}\\b`, 'i');
    if (re.test(latin)) {
      return { amount: val, matchedText: phrase };
    }
  }

  // 3. Spoken number composition (e.g. "two hundred fifty", "panch sau")
  const words = latin.replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  let total = 0;
  let current = 0;
  let foundWordNum = false;

  for (const w of words) {
    if (WORD_NUMBERS[w] !== undefined) {
      current += WORD_NUMBERS[w];
      foundWordNum = true;
    } else if (MULTIPLIER_NUMBERS[w] !== undefined) {
      foundWordNum = true;
      const mult = MULTIPLIER_NUMBERS[w];
      if (current === 0) current = 1;
      current *= mult;
      if (mult >= 1000) {
        total += current;
        current = 0;
      }
    } else if (foundWordNum) {
      break;
    }
  }

  const composed = total + current;
  if (foundWordNum && composed > 0) {
    return { amount: composed, matchedText: '' };
  }

  return { amount: null, matchedText: '' };
}

/**
 * Extracts and fuzzy-matches customer name from the utterance.
 */
export function extractCustomer(rawText, existingCustomers = []) {
  const normalized = normalizeDigits(rawText || '');
  // Transliterate Devanagari / Kannada into Latin for uniform cleanup & matching
  const latin = transliterateToLatin(normalized)
    .replace(/[₹?.,!|"'()]/g, ' ')
    .replace(/\d+/g, ' ');

  const tokens = latin.split(/\s+/).filter(Boolean);

  // Strip number words and stop words
  const candidateTokens = [];
  for (const tok of tokens) {
    const low = tok.toLowerCase();
    if (STOP_WORDS.has(low)) continue;
    if (WORD_NUMBERS[low] !== undefined || MULTIPLIER_NUMBERS[low] !== undefined) continue;
    if (COMPOUND_NUMBERS[low] !== undefined) continue;
    if (low.length < 2) continue;
    candidateTokens.push(tok);
  }

  if (candidateTokens.length === 0) {
    return { customerName: '', matchedCustomer: null };
  }

  // First try matching any individual or consecutive pair of tokens against existing customers
  for (let i = 0; i < candidateTokens.length; i++) {
    const single = matchCustomerName(candidateTokens[i], existingCustomers);
    if (single.matchedCustomer) {
      return { customerName: single.displayName, matchedCustomer: single.matchedCustomer };
    }
    if (i + 1 < candidateTokens.length) {
      const pair = matchCustomerName(
        `${candidateTokens[i]} ${candidateTokens[i + 1]}`,
        existingCustomers
      );
      if (pair.matchedCustomer) {
        return { customerName: pair.displayName, matchedCustomer: pair.matchedCustomer };
      }
    }
  }

  // Otherwise use up to first 2 candidate tokens as new customer name
  const rawCandidate = candidateTokens.slice(0, 2).join(' ');
  const resolved = matchCustomerName(rawCandidate, existingCustomers);
  return {
    customerName: resolved.displayName,
    matchedCustomer: resolved.matchedCustomer,
  };
}

/**
 * Detects whether the user is confirming or rejecting on the Confirmation Card.
 */
export function parseConfirmationCommand(transcript = '') {
  const raw = transcript.trim();
  if (!raw) return 'unknown';
  const lower = raw.toLowerCase();
  const latin = transliterateToLatin(raw).toLowerCase();

  if (containsAnyPhrase(lower, REJECT_PATTERNS) || containsAnyPhrase(latin, REJECT_PATTERNS)) {
    return 'reject';
  }
  if (containsAnyPhrase(lower, CONFIRM_PATTERNS) || containsAnyPhrase(latin, CONFIRM_PATTERNS)) {
    return 'confirm';
  }
  return 'unknown';
}

/**
 * Parses voice edits while the Confirmation Card is open (e.g., "300", "payment", "name Sita").
 */
export function parseVoiceEdit(transcript = '', currentDraft = {}, existingCustomers = []) {
  const lower = transcript.toLowerCase();
  const latin = transliterateToLatin(transcript).toLowerCase();
  const updated = { ...currentDraft };
  let changed = false;

  if (containsAnyPhrase(lower, PAYMENT_KEYWORDS) || containsAnyPhrase(latin, PAYMENT_KEYWORDS)) {
    updated.type = 'payment';
    changed = true;
  } else if (containsAnyPhrase(lower, CREDIT_KEYWORDS) || containsAnyPhrase(latin, CREDIT_KEYWORDS)) {
    updated.type = 'credit';
    changed = true;
  }

  const { amount } = extractAmount(transcript);
  if (amount && amount > 0) {
    updated.amount = amount;
    changed = true;
  }

  const { customerName, matchedCustomer } = extractCustomer(transcript, existingCustomers);
  if (customerName) {
    updated.customerName = customerName;
    updated.matchedCustomer = matchedCustomer;
    changed = true;
  }

  return { changed, draft: updated };
}

/**
 * Deterministic rule-based parser for English, Hindi/Hinglish, Kannada/Kanglish, and mixed speech.
 */
export function parseWithRules(transcript = '', context = {}) {
  const { existingCustomers = [] } = context;
  const raw = (transcript || '').trim();
  if (!raw) {
    return { intent: 'unknown', source: 'rules', raw };
  }

  const normalized = normalizeDigits(raw);
  const lower = normalized.toLowerCase();
  const latin = transliterateToLatin(normalized).toLowerCase();

  // 1. Daily Summary intent
  if (containsAnyPhrase(lower, SUMMARY_KEYWORDS) || containsAnyPhrase(latin, SUMMARY_KEYWORDS)) {
    return {
      intent: 'summary',
      source: 'rules',
      raw,
    };
  }

  const { amount } = extractAmount(normalized);
  const { customerName, matchedCustomer } = extractCustomer(normalized, existingCustomers);

  const hasQuestion =
    raw.includes('?') ||
    /\b(kitna|kitne|eshtu|estu|how much|what|kya|yenu|enu)\b/i.test(latin) ||
    /कितना|ಎಷ್ಟು/.test(raw);

  const hasBalanceSignal =
    containsAnyPhrase(lower, BALANCE_STRONG_PHRASES) ||
    containsAnyPhrase(latin, BALANCE_STRONG_PHRASES);

  const hasCreditSignal =
    containsAnyPhrase(lower, CREDIT_KEYWORDS) ||
    containsAnyPhrase(latin, CREDIT_KEYWORDS);

  const hasPaymentSignal =
    containsAnyPhrase(lower, PAYMENT_KEYWORDS) ||
    containsAnyPhrase(latin, PAYMENT_KEYWORDS);

  // Postposition heuristics (very reliable in Hinglish & Kanglish):
  // "Ramesh ko 200" / "Ramesh ge 200" => Credit Given
  // "Sita ne 150" / "Sita se 150" / "Sita inda 150" => Payment Received
  const hasCreditPostposition = /\b(ko|ge|ige)\b/i.test(latin) || / को | ಗೆ /.test(raw);
  const hasPaymentPostposition = /\b(ne|se|inda)\b/i.test(latin) || / ने | से | ಇಂದ /.test(raw);

  // 2. Balance Check intent
  // e.g. "Ramesh ka kitna baaki hai?", "Ramesh balance", "Ramesh ge eshtu baaki?"
  if ((hasBalanceSignal && !amount) || (hasBalanceSignal && hasQuestion)) {
    if (!customerName) {
      return {
        intent: 'clarify',
        pendingIntent: 'balance',
        missing: 'name',
        customerName: '',
        amount: null,
        type: null,
        source: 'rules',
        raw,
      };
    }
    return {
      intent: 'balance',
      customerName,
      matchedCustomer,
      source: 'rules',
      raw,
    };
  }

  // 3. Determine transaction type (Credit Given vs Payment Received)
  let txType = null;
  if (hasPaymentSignal && !hasCreditSignal) {
    txType = 'payment';
  } else if (hasCreditSignal && !hasPaymentSignal) {
    txType = 'credit';
  } else if (hasPaymentPostposition && !hasCreditPostposition) {
    txType = 'payment';
  } else if (hasCreditPostposition && !hasPaymentPostposition) {
    txType = 'credit';
  }

  // Special Kannada nuance: "Ramesh ge 200 kottide" has "ge" (to Ramesh) -> credit
  // while "Sita 150 kottaru" has no "ge" -> payment (Sita gave)
  if (hasCreditPostposition && /\b(kottide|kotte)\b/i.test(latin)) {
    txType = 'credit';
  }

  // 4. Slot validation & clarification instead of guessing
  if (txType || amount || customerName) {
    if (txType && customerName && amount) {
      return {
        intent: txType,
        type: txType,
        customerName,
        matchedCustomer,
        amount,
        source: 'rules',
        raw,
      };
    }

    if (txType && amount && !customerName) {
      return {
        intent: 'clarify',
        pendingIntent: txType,
        missing: 'name',
        type: txType,
        amount,
        customerName: '',
        matchedCustomer: null,
        source: 'rules',
        raw,
      };
    }

    if (txType && customerName && !amount) {
      return {
        intent: 'clarify',
        pendingIntent: txType,
        missing: 'amount',
        type: txType,
        amount: null,
        customerName,
        matchedCustomer,
        source: 'rules',
        raw,
      };
    }

    if (!txType && customerName && amount) {
      return {
        intent: 'clarify',
        pendingIntent: 'transaction',
        missing: 'type',
        type: null,
        amount,
        customerName,
        matchedCustomer,
        source: 'rules',
        raw,
      };
    }

    // Just a customer name with balance-like phrasing or standalone name? Don't guess!
    return {
      intent: 'unknown',
      source: 'rules',
      raw,
    };
  }

  return {
    intent: 'unknown',
    source: 'rules',
    raw,
  };
}

/**
 * Merges a follow-up answer when the assistant asked a clarifying question.
 */
export function mergeClarification(pending, followUpTranscript, existingCustomers = []) {
  const raw = (followUpTranscript || '').trim();
  if (!raw) return { intent: 'unknown', source: 'rules', raw };

  const followParsed = parseWithRules(raw, { existingCustomers });

  // If the user spoke a full new command instead (e.g., "Aaj ka hisaab" or full entry), honor it
  if (
    followParsed.intent === 'summary' ||
    followParsed.intent === 'balance' ||
    followParsed.intent === 'credit' ||
    followParsed.intent === 'payment'
  ) {
    return followParsed;
  }

  if (pending.pendingIntent === 'balance' && pending.missing === 'name') {
    const { customerName, matchedCustomer } = extractCustomer(raw, existingCustomers);
    if (customerName) {
      return {
        intent: 'balance',
        customerName,
        matchedCustomer,
        source: 'rules',
        raw,
      };
    }
    return { intent: 'unknown', source: 'rules', raw };
  }

  const next = {
    type: pending.type,
    amount: pending.amount,
    customerName: pending.customerName,
    matchedCustomer: pending.matchedCustomer,
  };

  if (pending.missing === 'name') {
    const { customerName, matchedCustomer } = extractCustomer(raw, existingCustomers);
    if (customerName) {
      next.customerName = customerName;
      next.matchedCustomer = matchedCustomer;
    }
  } else if (pending.missing === 'amount') {
    const { amount } = extractAmount(raw);
    if (amount) {
      next.amount = amount;
    }
  } else if (pending.missing === 'type') {
    const lower = raw.toLowerCase();
    const latin = transliterateToLatin(raw).toLowerCase();
    if (containsAnyPhrase(lower, PAYMENT_KEYWORDS) || containsAnyPhrase(latin, PAYMENT_KEYWORDS)) {
      next.type = 'payment';
    } else if (containsAnyPhrase(lower, CREDIT_KEYWORDS) || containsAnyPhrase(latin, CREDIT_KEYWORDS)) {
      next.type = 'credit';
    }
  }

  if (next.type && next.customerName && next.amount) {
    return {
      intent: next.type,
      type: next.type,
      customerName: next.customerName,
      matchedCustomer: next.matchedCustomer,
      amount: next.amount,
      source: 'rules',
      raw,
    };
  }

  return { intent: 'unknown', source: 'rules', raw };
}

/**
 * Main parser entry point. Uses registered LLM parser if plugged in,
 * with automatic fallback to the built-in rule-based parser.
 */
export async function parseSpeech(transcript, context = {}, llmAdapter = activeLLMParser) {
  if (typeof llmAdapter === 'function') {
    try {
      const llmResult = await llmAdapter(transcript, context);
      if (llmResult && llmResult.intent && llmResult.intent !== 'unknown') {
        return { ...llmResult, source: 'llm' };
      }
    } catch {
      // Fall back silently to deterministic rules
    }
  }
  return parseWithRules(transcript, context);
}
