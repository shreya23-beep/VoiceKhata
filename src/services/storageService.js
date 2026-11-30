const STORAGE_KEY = 'voicekhata_state_v1';
const LANG_KEY = 'voicekhata_lang_v1';

import { createDemoState } from '../data/demoData';

export function loadLedgerState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const demo = createDemoState();
      saveLedgerState(demo);
      return demo;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.customers) || !Array.isArray(parsed.transactions)) {
      const demo = createDemoState();
      saveLedgerState(demo);
      return demo;
    }
    return parsed;
  } catch {
    return createDemoState();
  }
}

export function saveLedgerState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function resetToDemoState() {
  const demo = createDemoState();
  saveLedgerState(demo);
  return demo;
}

export function loadLanguage() {
  try {
    const lang = localStorage.getItem(LANG_KEY);
    if (lang === 'en' || lang === 'hi' || lang === 'kn') {
      return lang;
    }
  } catch {
    // ignore
  }
  return 'en';
}

export function saveLanguage(lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore
  }
}

export function computeCustomerBalances(customers, transactions) {
  const balances = new Map();
  for (const c of customers) {
    balances.set(c.id, 0);
  }
  for (const tx of transactions) {
    const prev = balances.get(tx.customerId) || 0;
    if (tx.type === 'credit') {
      balances.set(tx.customerId, prev + Number(tx.amount || 0));
    } else if (tx.type === 'payment') {
      balances.set(tx.customerId, prev - Number(tx.amount || 0));
    }
  }
  return balances;
}

export function isSameLocalDay(isoDate, referenceDate = new Date()) {
  const d = new Date(isoDate);
  return (
    d.getFullYear() === referenceDate.getFullYear() &&
    d.getMonth() === referenceDate.getMonth() &&
    d.getDate() === referenceDate.getDate()
  );
}

export function computeDailyMetrics(customers, transactions) {
  let todayCredit = 0;
  let todayCollected = 0;

  for (const tx of transactions) {
    if (!isSameLocalDay(tx.createdAt)) continue;
    const amt = Number(tx.amount || 0);
    if (tx.type === 'credit') {
      todayCredit += amt;
    } else if (tx.type === 'payment') {
      todayCollected += amt;
    }
  }

  // Total daily sales turnover = Credit Sales + Payments/Cash Collected today
  const todaySales = todayCredit + todayCollected;

  const balancesMap = computeCustomerBalances(customers, transactions);
  const topDebtors = customers
    .map((c) => ({ ...c, balance: balancesMap.get(c.id) || 0 }))
    .filter((c) => c.balance > 0)
    .sort((a, b) => b.balance - a.balance)
    .slice(0, 3);

  return {
    todaySales,
    todayCredit,
    todayCollected,
    topDebtors,
  };
}
