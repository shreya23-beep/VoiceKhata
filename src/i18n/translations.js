export const LANGUAGES = {
  en: {
    code: 'en',
    label: 'English',
    nativeLabel: 'English',
    speechLang: 'en-IN',
  },
  hi: {
    code: 'hi',
    label: 'Hindi',
    nativeLabel: 'हिन्दी',
    speechLang: 'hi-IN',
  },
  kn: {
    code: 'kn',
    label: 'Kannada',
    nativeLabel: 'ಕನ್ನಡ',
    speechLang: 'kn-IN',
  },
};

export const UI_TEXT = {
  en: {
    appName: 'VoiceKhata',
    tagline: 'Speak to record your ledger',
    navHome: 'Home',
    navCustomers: 'Customers',
    navSummary: 'Summary',
    todaySales: "Today's Sales",
    todayCredit: 'Credit Given',
    salesSubtext: 'Credit + Collected',
    creditSubtext: 'Udhaar today',
    tapToSpeak: 'Tap & Speak',
    listening: 'Listening... Speak now',
    listeningConfirm: 'Say "Yes" or "Haan" to save',
    processing: 'Understanding...',
    trySaying: 'Try saying:',
    example1: '"Ramesh ko 200 ka udhaar"',
    example2: '"Sita ne 150 de diye"',
    example3: '"Ramesh ka kitna baaki hai?"',
    example4: '"Aaj ka hisaab"',
    recentEntries: 'Recent Entries',
    noEntries: 'No entries yet. Tap the mic to add one.',
    undoLast: 'Undo last entry',
    undidMessage: 'Undid last entry',
    creditGiven: 'Credit Given',
    paymentReceived: 'Payment Received',
    youGot: 'You got',
    youGave: 'You gave',
    confirmEntry: 'Confirm Entry',
    confirmPrompt: 'Say "Haan" / "Yes" to save, or tap Edit',
    customerName: 'Customer Name',
    amount: 'Amount (₹)',
    entryType: 'Entry Type',
    saveEntry: 'Save Entry',
    cancel: 'Cancel',
    edit: 'Edit',
    speakConfirm: 'Voice Confirm',
    searchCustomers: 'Search customer name...',
    owed: 'To Collect',
    settled: 'Settled',
    advance: 'Advance',
    noCustomers: 'No customers match your search.',
    back: 'Back',
    currentBalance: 'Current Balance',
    sendReminder: 'Send Reminder',
    reminderLang: 'Reminder Language',
    reminderPreview: 'WhatsApp Message Preview',
    copyMessage: 'Copy',
    copied: 'Copied!',
    openWhatsApp: 'Share on WhatsApp',
    transactionHistory: 'Transaction History',
    noTransactions: 'No transactions yet.',
    dailySummary: 'Daily Summary',
    todayLabel: 'Today',
    moneyCollected: 'Money Collected',
    topDebtors: 'Top 3 Customers Who Owe',
    allSettled: 'Great! No pending dues.',
    readAloud: 'Read Aloud',
    stopReading: 'Stop Reading',
    settings: 'Settings',
    resetDemo: 'Reset Demo Data',
    resetDemoDesc: 'Restore the 5 sample customers (Ramesh, Sita, Mahesh, Lakshmi, Imran) and sample transactions.',
    resetDone: 'Demo data restored!',
    close: 'Close',
    typeInstead: 'Type command instead',
    typePlaceholder: 'e.g. Ramesh ko 200 ka udhaar',
    send: 'Go',
    micBlockedTitle: 'Microphone access needed',
    micBlockedDesc: 'Please allow microphone permission in your browser settings, or type your entry below.',
    micUnsupportedTitle: 'Voice input unavailable in this browser',
    micUnsupportedDesc: 'Use Chrome/Edge on mobile or desktop for voice, or type your entry below.',
    micNetworkTitle: 'Voice service unavailable in this window',
    micNetworkDesc: 'Speech recognition requires Chrome/Edge with internet access (embedded previews often block it). Open in Chrome/Edge or type below.',
    offlineBanner: 'Offline mode · Ledger & text entry work locally',
    offlineVoiceDesc: 'Device is offline. Type your entry below or tap a quick phrase (data saves locally).',
    noSpeechMsg: "Didn't hear anything. Please tap the mic and speak clearly.",
    noisyMsg: 'Background sounds noisy or unclear. Please try speaking closer to the mic.',
    speakClarify: 'Tap mic to answer',
    newCustomerBadge: 'New customer',
    existingCustomerBadge: 'Existing customer',
    balanceLookupTitle: 'Customer Balance',
    voiceTip: 'Supports Kannada, Hindi, English & mixed speech',
  },
  hi: {
    appName: 'VoiceKhata',
    tagline: 'बोलकर खाता लिखें',
    navHome: 'होम',
    navCustomers: 'ग्राहक',
    navSummary: 'हिसाब',
    todaySales: 'आज की बिक्री',
    todayCredit: 'आज का उधार',
    salesSubtext: 'उधार + वसूली',
    creditSubtext: 'दिया गया उधार',
    tapToSpeak: 'बोलने के लिए दबाएं',
    listening: 'सुन रहा हूँ... अभी बोलें',
    listeningConfirm: 'सेव करने के लिए "हाँ" या "Yes" बोलें',
    processing: 'समझ रहा हूँ...',
    trySaying: 'ऐसा बोलें:',
    example1: '"रमेश को 200 का उधार"',
    example2: '"सीता ने 150 दे दिए"',
    example3: '"रमेश का कितना बाकी है?"',
    example4: '"आज का हिसाब"',
    recentEntries: 'हाल की एंट्री',
    noEntries: 'अभी कोई एंट्री नहीं है। माइक दबाकर बोलें।',
    undoLast: 'आखिरी एंट्री हटाएं',
    undidMessage: 'आखिरी एंट्री वापस ली गई',
    creditGiven: 'उधार दिया',
    paymentReceived: 'पैसे मिले',
    youGot: 'आपको मिले',
    youGave: 'आपने दिए',
    confirmEntry: 'एंट्री पक्की करें',
    confirmPrompt: 'सेव करने के लिए "हाँ" बोलें या बदलें',
    customerName: 'ग्राहक का नाम',
    amount: 'रकम (₹)',
    entryType: 'प्रकार',
    saveEntry: 'सेव करें',
    cancel: 'रद्द करें',
    edit: 'बदलें',
    speakConfirm: 'बोलकर हाँ कहें',
    searchCustomers: 'ग्राहक का नाम खोजें...',
    owed: 'बाकी है',
    settled: 'हिसाब बराबर',
    advance: 'जमा',
    noCustomers: 'कोई ग्राहक नहीं मिला।',
    back: 'वापस',
    currentBalance: 'कुल बाकी',
    sendReminder: 'रिमाइंडर भेजें',
    reminderLang: 'रिमाइंडर की भाषा',
    reminderPreview: 'व्हाट्सएप संदेश',
    copyMessage: 'कॉपी करें',
    copied: 'कॉपी हो गया!',
    openWhatsApp: 'WhatsApp पर भेजें',
    transactionHistory: 'लेन-देन का इतिहास',
    noTransactions: 'कोई लेन-देन नहीं है।',
    dailySummary: 'आज का हिसाब',
    todayLabel: 'आज',
    moneyCollected: 'वसूली (मिले पैसे)',
    topDebtors: 'सबसे ज्यादा बाकी वाले 3 ग्राहक',
    allSettled: 'बहुत बढ़िया! किसी का बाकी नहीं है।',
    readAloud: 'सुनें (Read Aloud)',
    stopReading: 'रोकें',
    settings: 'सेटिंग्स',
    resetDemo: 'डेमो डेटा रीसेट करें',
    resetDemoDesc: '5 सैंपल ग्राहक (रमेश, सीता, महेश, लक्ष्मी, इमरान) और उनके लेन-देन वापस लाएं।',
    resetDone: 'डेमो डेटा रीसेट हो गया!',
    close: 'बंद करें',
    typeInstead: 'लिखकर एंट्री करें',
    typePlaceholder: 'जैसे: Ramesh ko 200 ka udhaar',
    send: 'आगे',
    micBlockedTitle: 'माइक्रोफोन की अनुमति दें',
    micBlockedDesc: 'ब्राउज़र में माइक की अनुमति चालू करें, या नीचे लिखकर एंट्री करें।',
    micUnsupportedTitle: 'इस ब्राउज़र में वॉइस सपोर्ट नहीं है',
    micUnsupportedDesc: 'बोलकर लिखने के लिए Chrome का उपयोग करें, या नीचे टाइप करें।',
    micNetworkTitle: 'इस विंडो में वॉइस सेवा उपलब्ध नहीं है',
    micNetworkDesc: 'वॉइस इनपुट के लिए इंटरनेट के साथ Chrome/Edge में खोलें, या नीचे टाइप करें।',
    offlineBanner: 'ऑफ़लाइन मोड · खाता और टाइपिंग बिना इंटरनेट काम करते हैं',
    offlineVoiceDesc: 'इंटरनेट बंद है। नीचे लिखकर या उदाहरण दबाकर एंट्री करें (डेटा फोन में सेव रहेगा)।',
    noSpeechMsg: 'आवाज़ सुनाई नहीं दी। कृपया माइक दबाकर साफ बोलें।',
    noisyMsg: 'शोर ज्यादा है या आवाज़ साफ नहीं आई। पास आकर बोलें।',
    speakClarify: 'जवाब बोलने के लिए माइक दबाएं',
    newCustomerBadge: 'नया ग्राहक',
    existingCustomerBadge: 'पुराना ग्राहक',
    balanceLookupTitle: 'ग्राहक का बाकी',
    voiceTip: 'कन्नड़, हिन्दी, इंग्लिश और मिली-जुली भाषा समझता है',
  },
  kn: {
    appName: 'VoiceKhata',
    tagline: 'ಮಾತನಾಡಿ ಖಾತೆ ಬರೆಯಿರಿ',
    navHome: 'ಮುಖಪುಟ',
    navCustomers: 'ಗ್ರಾಹಕರು',
    navSummary: 'ಲೆಕ್ಕ',
    todaySales: 'ಇಂದಿನ ಮಾರಾಟ',
    todayCredit: 'ಇಂದಿನ ಉದಾರ',
    salesSubtext: 'ಉದಾರ + ವಸೂಲಿ',
    creditSubtext: 'ನೀಡಿದ ಉದಾರ',
    tapToSpeak: 'ಮಾತನಾಡಲು ಒತ್ತಿ',
    listening: 'ಕೇಳುತ್ತಿದ್ದೇನೆ... ಈಗ ಮಾತನಾಡಿ',
    listeningConfirm: 'ಉಳಿಸಲು "ಹೌದು" ಅಥವಾ "Yes" ಹೇಳಿ',
    processing: 'ಅರ್ಥಮಾಡಿಕೊಳ್ಳುತ್ತಿದ್ದೇನೆ...',
    trySaying: 'ಹೀಗೆ ಹೇಳಿ ನೋಡಿ:',
    example1: '"ರಮೇಶ್ ಗೆ 200 ಉದಾರ"',
    example2: '"ಸೀತಾ 150 ಕೊಟ್ಟರು"',
    example3: '"ರಮೇಶ್ ಬಾಕಿ ಎಷ್ಟು?"',
    example4: '"ಇವತ್ತಿನ ಲೆಕ್ಕ"',
    recentEntries: 'ಇತ್ತೀಚಿನ ದಾಖಲೆಗಳು',
    noEntries: 'ಇನ್ನೂ ಯಾವುದೇ ದಾಖಲೆ ಇಲ್ಲ. ಮೈಕ್ ಒತ್ತಿ ಹೇಳಿ.',
    undoLast: 'ಕೊನೆಯ ದಾಖಲೆ ರದ್ದುಮಾಡಿ',
    undidMessage: 'ಕೊನೆಯ ದಾಖಲೆ ರದ್ದುಗೊಳಿಸಲಾಗಿದೆ',
    creditGiven: 'ಉದಾರ ನೀಡಲಾಗಿದೆ',
    paymentReceived: 'ಹಣ ಬಂದಿದೆ',
    youGot: 'ನಿಮಗೆ ಬಂದಿದೆ',
    youGave: 'ನೀವು ಕೊಟ್ಟಿದ್ದೀರಿ',
    confirmEntry: 'ದಾಖಲೆ ಖಚಿತಪಡಿಸಿ',
    confirmPrompt: 'ಉಳಿಸಲು "ಹೌದು" / "Yes" ಹೇಳಿ ಅಥವಾ ಬದಲಾಯಿಸಿ',
    customerName: 'ಗ್ರಾಹಕರ ಹೆಸರು',
    amount: 'ಮೊತ್ತ (₹)',
    entryType: 'ಪ್ರಕಾರ',
    saveEntry: 'ಉಳಿಸಿ',
    cancel: 'ರದ್ದು',
    edit: 'ತಿದ್ದು',
    speakConfirm: 'ಧ್ವನಿಯಿಂದ ಖಚಿತಪಡಿಸಿ',
    searchCustomers: 'ಗ್ರಾಹಕರ ಹೆಸರು ಹುಡುಕಿ...',
    owed: 'ಬಾಕಿ ಇದೆ',
    settled: 'ಚುಕ್ತಾ ಆಗಿದೆ',
    advance: 'ಮುಂಗಡ',
    noCustomers: 'ಯಾವುದೇ ಗ್ರಾಹಕರು ಕಂಡುಬಂದಿಲ್ಲ.',
    back: 'ಹಿಂದೆ',
    currentBalance: 'ಪ್ರಸ್ತುತ ಬಾಕಿ',
    sendReminder: 'ಜ್ಞಾಪನೆ ಕಳುಹಿಸಿ',
    reminderLang: 'ಜ್ಞಾಪನೆ ಭಾಷೆ',
    reminderPreview: 'WhatsApp ಸಂದೇಶ',
    copyMessage: 'ಕಾಪಿ ಮಾಡಿ',
    copied: 'ಕಾಪಿ ಆಯಿತು!',
    openWhatsApp: 'WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ',
    transactionHistory: 'ವಹಿವಾಟು ಇತಿಹಾಸ',
    noTransactions: 'ಯಾವುದೇ ವಹಿವಾಟುಗಳಿಲ್ಲ.',
    dailySummary: 'ಇವತ್ತಿನ ಲೆಕ್ಕ',
    todayLabel: 'ಇಂದು',
    moneyCollected: 'ವಸೂಲಾದ ಹಣ',
    topDebtors: 'ಹೆಚ್ಚು ಬಾಕಿ ಇರುವ 3 ಗ್ರಾಹಕರು',
    allSettled: 'ಒಳ್ಳೆಯದು! ಯಾರ ಬಾಕಿಯೂ ಇಲ್ಲ.',
    readAloud: 'ಓದಿ ಹೇಳು (Read Aloud)',
    stopReading: 'ನಿಲ್ಲಿಸಿ',
    settings: 'ಸೆಟ್ಟಿಂಗ್ಸ್',
    resetDemo: 'ಡೆಮೊ ಡೇಟಾ ಮರುಹೊಂದಿಸಿ',
    resetDemoDesc: '5 ಮಾದರಿ ಗ್ರಾಹಕರನ್ನು (ರಮೇಶ್, ಸೀತಾ, ಮಹೇಶ್, ಲಕ್ಷ್ಮಿ, ಇಮ್ರಾನ್) ಮರಳಿ ತನ್ನಿ.',
    resetDone: 'ಡೆಮೊ ಡೇಟಾ ಮರುಹೊಂದಿಸಲಾಗಿದೆ!',
    close: 'ಮುಚ್ಚಿ',
    typeInstead: 'ಟೈಪ್ ಮಾಡಿ ಸೇರಿಸಿ',
    typePlaceholder: 'ಉದಾ: Ramesh ge 200 udhaara',
    send: 'ಸೇರಿಸಿ',
    micBlockedTitle: 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ಬೇಕು',
    micBlockedDesc: 'ಬ್ರೌಸರ್ ಸೆಟ್ಟಿಂಗ್ಸ್‌ನಲ್ಲಿ ಮೈಕ್ ಅನುಮತಿ ನೀಡಿ, ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
    micUnsupportedTitle: 'ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಸೌಲಭ್ಯವಿಲ್ಲ',
    micUnsupportedDesc: 'ಧ್ವನಿಗಾಗಿ Chrome ಬಳಸಿ, ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
    micNetworkTitle: 'ಈ ವಿಂಡೋದಲ್ಲಿ ಧ್ವನಿ ಸೇವೆ ಲಭ್ಯವಿಲ್ಲ',
    micNetworkDesc: 'ಧ್ವನಿ ಇನ್‌ಪುಟ್‌ಗಾಗಿ ಇಂಟರ್ನೆಟ್ ಇರುವ Chrome/Edge ನಲ್ಲಿ ತೆರೆಯಿರಿ, ಅಥವಾ ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ.',
    offlineBanner: 'ಆಫ್‌ಲೈನ್ ಮೋಡ್ · ಖಾತೆ ಮತ್ತು ಟೈಪಿಂಗ್ ಇಂಟರ್ನೆಟ್ ಇಲ್ಲದೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ',
    offlineVoiceDesc: 'ಇಂಟರ್ನೆಟ್ ಇಲ್ಲ. ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಉದಾಹರಣೆ ಒತ್ತಿ (ಡೇಟಾ ಫೋನ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ).',
    noSpeechMsg: 'ಧ್ವನಿ ಕೇಳಿಸಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಮೈಕ್ ಒತ್ತಿ ಸ್ಪಷ್ಟವಾಗಿ ಮಾತನಾಡಿ.',
    noisyMsg: 'ಸುತ್ತಮುತ್ತ ಶಬ್ದ ಹೆಚ್ಚಾಗಿದೆ. ಮೈಕ್ ಹತ್ತಿರ ಮಾತನಾಡಿ.',
    speakClarify: 'ಉತ್ತರಿಸಲು ಮೈಕ್ ಒತ್ತಿ',
    newCustomerBadge: 'ಹೊಸ ಗ್ರಾಹಕ',
    existingCustomerBadge: 'ಹಳೆಯ ಗ್ರಾಹಕ',
    balanceLookupTitle: 'ಗ್ರಾಹಕರ ಬಾಕಿ',
    voiceTip: 'ಕನ್ನಡ, ಹಿಂದಿ, ಇಂಗ್ಲಿಷ್ ಮಿಶ್ರ ಭಾಷೆ ಅರ್ಥವಾಗುತ್ತದೆ',
  },
};

export function getSpokenPrompts(lang) {
  if (lang === 'hi') {
    return {
      confirmAsk: (name, amount, type) =>
        type === 'credit'
          ? `${name} को ${amount} रुपये का उधार। सेव करने के लिए हाँ बोलें।`
          : `${name} से ${amount} रुपये मिले। सेव करने के लिए हाँ बोलें।`,
      saved: (name, amount, type) =>
        type === 'credit'
          ? `सेव हो गया। ${name} के खाते में ${amount} रुपये उधार जोड़े गए।`
          : `सेव हो गया। ${name} से ${amount} रुपये जमा हुए।`,
      cancelled: 'ठीक है, रद्द कर दिया।',
      confirmRetry: 'सेव करने के लिए हाँ बोलें, या रद्द करने के लिए नहीं बोलें।',
      balanceOwed: (name, amount) => `${name} का ${amount} रुपये बाकी है।`,
      balanceSettled: (name) => `${name} का हिसाब बराबर है, कोई बाकी नहीं है।`,
      balanceAdvance: (name, amount) => `${name} के ${amount} रुपये जमा हैं।`,
      customerNotFound: (name) => `${name} नाम का कोई ग्राहक नहीं मिला।`,
      askName: (amount, type) =>
        type === 'credit'
          ? `${amount} रुपये का उधार किसके नाम लिखूं?`
          : `${amount} रुपये किसने दिए?`,
      askAmount: (name, type) =>
        type === 'credit'
          ? `${name} को कितने रुपये का उधार दिया?`
          : `${name} ने कितने रुपये दिए?`,
      askType: (name, amount) =>
        `${name} के ${amount} रुपये उधार दिए हैं या पैसे मिले हैं?`,
      askUnclear: 'माफ करें, समझ नहीं आया। कृपया नाम, रकम और उधार या जमा बोलें।',
      summaryReadout: ({ sales, credit, collected, topDebtors }) => {
        const topText =
          topDebtors.length > 0
            ? 'सबसे ज्यादा बाकी वाले ग्राहक: ' +
              topDebtors.map((d) => `${d.name} ${d.balance} रुपये`).join(', ')
            : 'किसी का कोई बाकी नहीं है।';
        return `आज का हिसाब। कुल बिक्री ${sales} रुपये, उधार दिया ${credit} रुपये, और वसूली हुई ${collected} रुपये। ${topText}`;
      },
    };
  }

  if (lang === 'kn') {
    return {
      confirmAsk: (name, amount, type) =>
        type === 'credit'
          ? `${name} ಅವರಿಗೆ ${amount} ರೂಪಾಯಿ ಉದಾರ. ಉಳಿಸಲು ಹೌದು ಎಂದು ಹೇಳಿ.`
          : `${name} ಅವರಿಂದ ${amount} ರೂಪಾಯಿ ಬಂದಿದೆ. ಉಳಿಸಲು ಹೌದು ಎಂದು ಹೇಳಿ.`,
      saved: (name, amount, type) =>
        type === 'credit'
          ? `ಉಳಿಸಲಾಗಿದೆ. ${name} ಖಾತೆಗೆ ${amount} ರೂಪಾಯಿ ಉದಾರ ಸೇರಿಸಲಾಗಿದೆ.`
          : `ಉಳಿಸಲಾಗಿದೆ. ${name} ಅವರಿಂದ ${amount} ರೂಪಾಯಿ ಜಮಾ ಆಗಿದೆ.`,
      cancelled: 'ಸರಿ, ರದ್ದುಮಾಡಲಾಗಿದೆ.',
      confirmRetry: 'ಉಳಿಸಲು ಹೌದು ಎಂದು ಹೇಳಿ, ಅಥವಾ ರದ್ದು ಮಾಡಲು ಬೇಡ ಎಂದು ಹೇಳಿ.',
      balanceOwed: (name, amount) => `${name} ಅವರ ${amount} ರೂಪಾಯಿ ಬಾಕಿ ಇದೆ.`,
      balanceSettled: (name) => `${name} ಅವರ ಲೆಕ್ಕ ಚುಕ್ತಾ ಆಗಿದೆ, ಬಾಕಿ ಇಲ್ಲ.`,
      balanceAdvance: (name, amount) => `${name} ಅವರ ${amount} ರೂಪಾಯಿ ಮುಂಗಡ ಜಮಾ ಇದೆ.`,
      customerNotFound: (name) => `${name} ಎಂಬ ಗ್ರಾಹಕರು ಕಂಡುಬಂದಿಲ್ಲ.`,
      askName: (amount, type) =>
        type === 'credit'
          ? `${amount} ರೂಪಾಯಿ ಉದಾರ ಯಾರ ಹೆಸರಿಗೆ ಬರೆಯಲಿ?`
          : `${amount} ರೂಪಾಯಿ ಯಾರು ಕೊಟ್ಟರು?`,
      askAmount: (name, type) =>
        type === 'credit'
          ? `${name} ಅವರಿಗೆ ಎಷ್ಟು ರೂಪಾಯಿ ಉದಾರ?`
          : `${name} ಎಷ್ಟು ರೂಪಾಯಿ ಕೊಟ್ಟರು?`,
      askType: (name, amount) =>
        `${name} ಅವರ ${amount} ರೂಪಾಯಿ ಉದಾರ ಕೊಟ್ಟಿದ್ದೋ ಅಥವಾ ಹಣ ಬಂದಿದ್ದೋ?`,
      askUnclear: 'ಕ್ಷಮಿಸಿ, ಅರ್ಥವಾಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಹೆಸರು, ಮೊತ್ತ ಮತ್ತು ಉದಾರ ಅಥವಾ ಪಾವತಿ ಹೇಳಿ.',
      summaryReadout: ({ sales, credit, collected, topDebtors }) => {
        const topText =
          topDebtors.length > 0
            ? 'ಹೆಚ್ಚು ಬಾಕಿ ಇರುವವರು: ' +
              topDebtors.map((d) => `${d.name} ${d.balance} ರೂಪಾಯಿ`).join(', ')
            : 'ಯಾರ ಬಾಕಿಯೂ ಇಲ್ಲ.';
        return `ಇವತ್ತಿನ ಲೆಕ್ಕ. ಒಟ್ಟು ಮಾರಾಟ ${sales} ರೂಪಾಯಿ, ಉದಾರ ${credit} ರೂಪಾಯಿ, ವಸೂಲಾದ ಹಣ ${collected} ರೂಪಾಯಿ. ${topText}`;
      },
    };
  }

  return {
    confirmAsk: (name, amount, type) =>
      type === 'credit'
        ? `Credit of ${amount} rupees for ${name}. Say yes or haan to save.`
        : `Payment of ${amount} rupees received from ${name}. Say yes or haan to save.`,
    saved: (name, amount, type) =>
      type === 'credit'
        ? `Saved. Added ${amount} rupees credit for ${name}.`
        : `Saved. Recorded ${amount} rupees payment from ${name}.`,
    cancelled: 'Okay, cancelled.',
    confirmRetry: 'Say yes or haan to save, or say no to cancel.',
    balanceOwed: (name, amount) => `${name} owes ${amount} rupees.`,
    balanceSettled: (name) => `${name}'s account is settled. Balance is zero.`,
    balanceAdvance: (name, amount) => `${name} has an advance balance of ${amount} rupees.`,
    customerNotFound: (name) => `I could not find a customer named ${name}.`,
    askName: (amount, type) =>
      type === 'credit'
        ? `Who should I add ${amount} rupees credit for?`
        : `Who did you receive ${amount} rupees from?`,
    askAmount: (name, type) =>
      type === 'credit'
        ? `How much credit did ${name} take?`
        : `How much did ${name} pay?`,
    askType: (name, amount) =>
      `Was ${amount} rupees credit given to ${name}, or payment received?`,
    askUnclear: "Sorry, I didn't catch that. Please say the customer name, amount, and credit or payment.",
    summaryReadout: ({ sales, credit, collected, topDebtors }) => {
      const topText =
        topDebtors.length > 0
          ? 'Top customers who owe: ' +
            topDebtors.map((d) => `${d.name} owes ${d.balance} rupees`).join(', ') +
            '.'
          : 'No pending customer dues.';
      return `Today's summary. Total sales ${sales} rupees. Credit given ${credit} rupees. Money collected ${collected} rupees. ${topText}`;
    },
  };
}

export function buildReminderMessage(name, balance, lang) {
  const amt = Math.max(0, Math.round(balance));
  if (lang === 'hi') {
    return `Namaste ${name} ji, aapka ₹${amt} baaki hai. Kripya jaldi de dijiye. Dhanyavaad.`;
  }
  if (lang === 'kn') {
    return `Namaskara ${name} avare, nimma ₹${amt} baaki ide. Dayavittu bega kodi. Dhanyavaadagalu.`;
  }
  return `Namaste ${name} ji, your pending balance is ₹${amt}. Please settle it soon. Thank you.`;
}
