# VoiceKhata

A mobile-first, voice-first digital ledger (*khata*) for small shopkeepers, kirana stores, vendors, and small traders in India. Shopkeepers can log credit given, record payments received, check customer balances, and review daily summaries using voice commands in **Kannada (`kn-IN`)**, **Hindi (`hi-IN`)**, **English (`en-IN`)**, or mixed speech (Hinglish & Kanglish).

---

## Features

- **Voice-First Ledger (Multilingual)**
  - Uses the browser **Web Speech API** (`SpeechRecognition` / `webkitSpeechRecognition`) with live language switching between `ಕನ್ನಡ` (`kn-IN`), `हिन्दी` (`hi-IN`), and `English` (`en-IN`).
  - Spoken replies via `speechSynthesis` after commands, confirmations, balance lookups, errors, and daily summary readouts (with automatic English audio fallback if regional OS TTS voices are unavailable).
- **Built-In Offline Rule-Based Parser + LLM Plug-In Hook**
  - Parses Hinglish, Kanglish, Devanagari, Kannada script, spoken number words (`two hundred`, `dedh sau`, `innooru`), and phonetic/spelling variations of customer names (`Ramesha`/`Ramesh`, `Seetha`/`Sita`, `Laxmi`/`Lakshmi`) with zero paid APIs.
  - Exposes `registerLLMParser()` in `src/parser/voiceParser.js` to plug in an LLM later with automatic fallback to deterministic rules.
- **Safe Confirmation Flow**
  - Never saves an entry without explicit confirmation.
  - Shows a **Confirmation Card** with extracted Customer Name, Amount, and Type (`Credit Given` / `Payment Received`).
  - Confirm hands-free by saying `"haan"`, `"yes"`, `"ಹೌದು"`, or `"हाँ"`, or edit by voice or tap.
  - Asks short clarifying questions aloud instead of guessing when name, amount, or intent is missing.
- **Shopkeeper-Centric Ledger Views**
  - **Home**: Today's Total Sales and Credit Given, centerpiece microphone button, text-input fallback, Undo Last Entry, and 5 most recent entries (`+₹` green *"You got"* for payments received, `-₹` red *"You gave"* for credit given).
  - **Customers**: Searchable list sorted by highest amount owed (red for owed, green for settled).
  - **Customer Detail**: Full transaction history, current balance, and a one-tap **Send Reminder** button sharing a polite reminder in the customer's preferred language via WhatsApp (`https://wa.me/?text=...`).
  - **Daily Summary**: Total Sales, Credit Given, Money Collected, Top 3 customers who owe money, and a **Read Aloud** button.
- **Offline-Ready PWA & Local Persistence**
  - All data is stored locally in `localStorage` (no login required).
  - Includes a Service Worker (`public/sw.js`) and PWA manifest (`public/manifest.webmanifest`) with zero external CDN dependencies.
  - Preloaded with 5 demo customers (**Ramesh, Sita, Mahesh, Lakshmi, Imran**) and a **Reset Demo Data** button in Settings.

---

## Supported Voice Commands

| Action | Example Commands |
| --- | --- |
| **Add Credit Given** | `"Ramesh ko 200 ka udhaar"`, `"Ramesh ge 200 udhaara"`, `"रमेश को 250 का उधार"` |
| **Record Payment Received** | `"Sita ne 150 de diye"`, `"Sita 150 kottaru"`, `"ಸೀತಾ 300 ಕೊಟ್ಟರು"` |
| **Check Customer Balance** | `"Ramesh ka kitna baaki hai?"`, `"Ramesh ge eshtu baaki"`, `"Check Ramesh balance"` |
| **Open Daily Summary** | `"Aaj ka hisaab"`, `"Ivattina lekka"`, `"ಇವತ್ತಿನ ಲೆಕ್ಕ"`, `"Today's summary"` |
| **Confirm / Cancel** | `"Haan"`, `"Yes"`, `"ಹೌದು"`, `"Nahi"`, `"Cancel"`, `"ಬೇಡ"` |

---

## Tech Stack

- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide React
- **Voice**: Web Speech API (`SpeechRecognition` / `speechSynthesis`)
- **Storage & Offline**: `localStorage`, Service Worker (`public/sw.js`), Web App Manifest (`public/manifest.webmanifest`)
- **Testing**: Vitest

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm
- Chrome or Microsoft Edge (recommended for Web Speech API voice recognition)

### Install & Run Locally

```bash
npm install
npm run dev
```

Open `http://localhost:5173` in Chrome or Edge and allow microphone access when prompted.

### Run Tests

```bash
npm test
```

### Build for Production

```bash
npm run build
npm run preview
```

---

## Project Structure

```text
├── public/
│   ├── icon.svg
│   ├── manifest.webmanifest
│   └── sw.js
├── src/
│   ├── components/
│   │   ├── BottomNav.jsx
│   │   ├── ConfirmationCard.jsx
│   │   ├── Header.jsx
│   │   ├── MicButton.jsx
│   │   └── TransactionRow.jsx
│   ├── data/
│   │   └── demoData.js
│   ├── i18n/
│   │   └── translations.js
│   ├── parser/
│   │   ├── transliterate.js
│   │   ├── voiceParser.js
│   │   └── voiceParser.test.js
│   ├── screens/
│   │   ├── CustomerDetailScreen.jsx
│   │   ├── CustomersScreen.jsx
│   │   ├── HomeScreen.jsx
│   │   ├── SettingsModal.jsx
│   │   └── SummaryScreen.jsx
│   ├── services/
│   │   ├── speechService.js
│   │   └── storageService.js
│   ├── utils/
│   │   └── formatters.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── index.html
├── package.json
└── vite.config.js
```

---

## Plugging In an LLM Later

Open `src/parser/voiceParser.js` and register an async parser function using `registerLLMParser`:

```js
import { registerLLMParser } from './parser/voiceParser';

registerLLMParser(async (transcript, { existingCustomers }) => {
  // Call your LLM endpoint and return:
  // { intent: 'credit' | 'payment' | 'balance' | 'summary' | 'clarify' | 'unknown', customerName, amount, type }
});
```

If the LLM call fails or returns `unknown`, `parseSpeech` automatically falls back to `parseWithRules`.

---

## Deploying

This is a static Vite SPA (`dist/`). You can deploy it to any HTTPS static host:

- **Vercel**: Run `npx vercel --prod` (Build Command: `npm run build`, Output Directory: `dist`)
- **Netlify**: Run `npx netlify-cli deploy --prod --dir=dist` or drag-and-drop the `dist/` folder in Netlify Drop
- **GitHub Pages / Cloudflare Pages**: Build with `npm run build` and publish `dist/`

> **Note**: Hosting over **HTTPS** is required for mobile browsers to grant microphone permissions and install the PWA.
