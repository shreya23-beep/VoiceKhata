import { describe, expect, it } from 'vitest';
import {
  mergeClarification,
  parseConfirmationCommand,
  parseSpeech,
  parseVoiceEdit,
  parseWithRules,
} from './voiceParser';

const demoCustomers = [
  { id: 'cust-ramesh', name: 'Ramesh', preferredLang: 'hi' },
  { id: 'cust-sita', name: 'Sita', preferredLang: 'hi' },
  { id: 'cust-mahesh', name: 'Mahesh', preferredLang: 'kn' },
  { id: 'cust-lakshmi', name: 'Lakshmi', preferredLang: 'kn' },
  { id: 'cust-imran', name: 'Imran', preferredLang: 'en' },
];

describe('VoiceKhata multilingual rule-based parser', () => {
  it('parses Hinglish credit command: "Ramesh ko 200 ka udhaar"', () => {
    const res = parseWithRules('Ramesh ko 200 ka udhaar', { existingCustomers: demoCustomers });
    expect(res.intent).toBe('credit');
    expect(res.type).toBe('credit');
    expect(res.customerName).toBe('Ramesh');
    expect(res.amount).toBe(200);
  });

  it('parses Hinglish payment command: "Sita ne 150 de diye"', () => {
    const res = parseWithRules('Sita ne 150 de diye', { existingCustomers: demoCustomers });
    expect(res.intent).toBe('payment');
    expect(res.type).toBe('payment');
    expect(res.customerName).toBe('Sita');
    expect(res.amount).toBe(150);
  });

  it('parses Hinglish balance query: "Ramesh ka kitna baaki hai?"', () => {
    const res = parseWithRules('Ramesh ka kitna baaki hai?', { existingCustomers: demoCustomers });
    expect(res.intent).toBe('balance');
    expect(res.customerName).toBe('Ramesh');
  });

  it('parses summary command: "Aaj ka hisaab" and Kannada "Ivattina lekka"', () => {
    expect(parseWithRules('Aaj ka hisaab', { existingCustomers: demoCustomers }).intent).toBe('summary');
    expect(parseWithRules('Ivattina lekka', { existingCustomers: demoCustomers }).intent).toBe('summary');
    expect(parseWithRules('ಇವತ್ತಿನ ಲೆಕ್ಕ', { existingCustomers: demoCustomers }).intent).toBe('summary');
    expect(parseWithRules('आज का हिसाब', { existingCustomers: demoCustomers }).intent).toBe('summary');
  });

  it('parses Kanglish credit and payment commands', () => {
    const creditRes = parseWithRules('Ramesh ge 200 udhaara', { existingCustomers: demoCustomers });
    expect(creditRes.intent).toBe('credit');
    expect(creditRes.customerName).toBe('Ramesh');
    expect(creditRes.amount).toBe(200);

    const payRes = parseWithRules('Sita 150 kottaru', { existingCustomers: demoCustomers });
    expect(payRes.intent).toBe('payment');
    expect(payRes.customerName).toBe('Sita');
    expect(payRes.amount).toBe(150);
  });

  it('parses Devanagari and Kannada script commands with fuzzy name matching', () => {
    const hiRes = parseWithRules('रमेश को 250 का उधार', { existingCustomers: demoCustomers });
    expect(hiRes.intent).toBe('credit');
    expect(hiRes.customerName).toBe('Ramesh');
    expect(hiRes.amount).toBe(250);

    const knRes = parseWithRules('ಸೀತಾ 300 ಕೊಟ್ಟರು', { existingCustomers: demoCustomers });
    expect(knRes.intent).toBe('payment');
    expect(knRes.customerName).toBe('Sita');
    expect(knRes.amount).toBe(300);
  });

  it('handles spelling variations of existing customers', () => {
    const laxmi = parseWithRules('Laxmi paid 120', { existingCustomers: demoCustomers });
    expect(laxmi.intent).toBe('payment');
    expect(laxmi.customerName).toBe('Lakshmi');
    expect(laxmi.amount).toBe(120);

    const seetha = parseWithRules('Seetha ko 500 udhar', { existingCustomers: demoCustomers });
    expect(seetha.intent).toBe('credit');
    expect(seetha.customerName).toBe('Sita');
    expect(seetha.amount).toBe(500);

    const ramesha = parseWithRules('Ramesha ge eshtu baaki', { existingCustomers: demoCustomers });
    expect(ramesha.intent).toBe('balance');
    expect(ramesha.customerName).toBe('Ramesh');
  });

  it('parses spoken word numbers in English, Hindi, and Kannada', () => {
    const enNum = parseWithRules('Add credit two hundred fifty for Imran', {
      existingCustomers: demoCustomers,
    });
    expect(enNum.intent).toBe('credit');
    expect(enNum.amount).toBe(250);
    expect(enNum.customerName).toBe('Imran');

    const hiNum = parseWithRules('Mahesh ko dedh sau udhaar', {
      existingCustomers: demoCustomers,
    });
    expect(hiNum.intent).toBe('credit');
    expect(hiNum.amount).toBe(150);
    expect(hiNum.customerName).toBe('Mahesh');

    const knNum = parseWithRules('Mahesh ge innooru udhaara', {
      existingCustomers: demoCustomers,
    });
    expect(knNum.intent).toBe('credit');
    expect(knNum.amount).toBe(200);
    expect(knNum.customerName).toBe('Mahesh');
  });

  it('asks for clarification instead of guessing when name, amount, or intent is missing', () => {
    const noName = parseWithRules('200 ka udhaar', { existingCustomers: demoCustomers });
    expect(noName.intent).toBe('clarify');
    expect(noName.missing).toBe('name');

    const noAmount = parseWithRules('Ramesh ko udhaar', { existingCustomers: demoCustomers });
    expect(noAmount.intent).toBe('clarify');
    expect(noAmount.missing).toBe('amount');

    const noIntent = parseWithRules('Ramesh 200', { existingCustomers: demoCustomers });
    expect(noIntent.intent).toBe('clarify');
    expect(noIntent.missing).toBe('type');

    // Follow-up slot completion
    const completed = mergeClarification(noIntent, 'udhaar', demoCustomers);
    expect(completed.intent).toBe('credit');
    expect(completed.customerName).toBe('Ramesh');
    expect(completed.amount).toBe(200);
  });

  it('recognizes voice confirmation and rejection in Hindi, Kannada, and English', () => {
    expect(parseConfirmationCommand('haan')).toBe('confirm');
    expect(parseConfirmationCommand('Yes save it')).toBe('confirm');
    expect(parseConfirmationCommand('ಹೌದು')).toBe('confirm');
    expect(parseConfirmationCommand('हाँ जी')).toBe('confirm');
    expect(parseConfirmationCommand('nahi cancel')).toBe('reject');
    expect(parseConfirmationCommand('ಬೇಡ')).toBe('reject');
  });

  it('supports voice edits on the confirmation card', () => {
    const initial = { customerName: 'Ramesh', amount: 200, type: 'credit' };
    const edited = parseVoiceEdit('350', initial, demoCustomers);
    expect(edited.changed).toBe(true);
    expect(edited.draft.amount).toBe(350);

    const editedType = parseVoiceEdit('payment received', initial, demoCustomers);
    expect(editedType.changed).toBe(true);
    expect(editedType.draft.type).toBe('payment');
  });

  it('supports plugging in an async LLM adapter with fallback to rules', async () => {
    const mockLLM = async () => ({
      intent: 'credit',
      customerName: 'Suresh',
      amount: 450,
      type: 'credit',
    });
    const llmOut = await parseSpeech('anything', { existingCustomers: demoCustomers }, mockLLM);
    expect(llmOut.source).toBe('llm');
    expect(llmOut.customerName).toBe('Suresh');
    expect(llmOut.amount).toBe(450);

    const failingLLM = async () => {
      throw new Error('offline');
    };
    const fallbackOut = await parseSpeech(
      'Ramesh ko 200 ka udhaar',
      { existingCustomers: demoCustomers },
      failingLLM
    );
    expect(fallbackOut.source).toBe('rules');
    expect(fallbackOut.intent).toBe('credit');
    expect(fallbackOut.amount).toBe(200);
  });
});
