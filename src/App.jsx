import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { WifiOff } from 'lucide-react';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { ConfirmationCard } from './components/ConfirmationCard';
import { HomeScreen } from './screens/HomeScreen';
import { CustomersScreen } from './screens/CustomersScreen';
import { CustomerDetailScreen } from './screens/CustomerDetailScreen';
import { SummaryScreen } from './screens/SummaryScreen';
import { SettingsModal } from './screens/SettingsModal';
import { LANGUAGES, UI_TEXT, getSpokenPrompts } from './i18n/translations';
import {
  computeCustomerBalances,
  computeDailyMetrics,
  loadLanguage,
  loadLedgerState,
  resetToDemoState,
  saveLanguage,
  saveLedgerState,
} from './services/storageService';
import {
  createSpeechRecognizer,
  hasVoiceForLang,
  isSpeechRecognitionSupported,
  primeSpeechSynthesis,
  speakText,
  stopSpeaking,
} from './services/speechService';
import {
  mergeClarification,
  parseConfirmationCommand,
  parseSpeech,
  parseVoiceEdit,
} from './parser/voiceParser';

export function App() {
  const [lang, setLang] = useState(() => loadLanguage());
  const [ledger, setLedger] = useState(() => loadLedgerState());
  const [activeTab, setActiveTab] = useState('home');
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  // Voice & confirmation state
  const [isListening, setIsListening] = useState(false);
  const [isListeningConfirm, setIsListeningConfirm] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [interimConfirmText, setInterimConfirmText] = useState('');
  const [lastTranscript, setLastTranscript] = useState('');
  const [voiceStatusMsg, setVoiceStatusMsg] = useState('');
  const [spokenFeedback, setSpokenFeedback] = useState('');
  const [micError, setMicError] = useState(null);
  const [micErrorDetail, setMicErrorDetail] = useState('');
  const [isOnline, setIsOnline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  const [pendingDraft, setPendingDraft] = useState(null);
  const [pendingClarification, setPendingClarification] = useState(null);
  const [clarificationQuestion, setClarificationQuestion] = useState('');
  const [undoStack, setUndoStack] = useState([]);

  const recognizerRef = useRef(null);
  const activeRecIdRef = useRef(0);
  const pendingDraftRef = useRef(null);
  const pendingClarificationRef = useRef(null);
  const langRef = useRef(lang);
  const ledgerRef = useRef(ledger);

  pendingDraftRef.current = pendingDraft;
  pendingClarificationRef.current = pendingClarification;
  langRef.current = lang;
  ledgerRef.current = ledger;

  const speechSupported = useMemo(() => isSpeechRecognitionSupported(), []);
  const labels = UI_TEXT[lang] || UI_TEXT.en;
  const speechLang = LANGUAGES[lang]?.speechLang || 'en-IN';

  useEffect(() => {
    saveLedgerState(ledger);
  }, [ledger]);

  useEffect(() => {
    saveLanguage(lang);
  }, [lang]);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setMicError((prev) => (prev === 'network' ? null : prev));
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.addEventListener('pointerdown', primeSpeechSynthesis, { once: true });

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('pointerdown', primeSpeechSynthesis);
      activeRecIdRef.current += 1;
      recognizerRef.current?.abort();
      stopSpeaking();
    };
  }, []);

  const balancesMap = useMemo(
    () => computeCustomerBalances(ledger.customers, ledger.transactions),
    [ledger.customers, ledger.transactions]
  );

  const customersWithBalances = useMemo(
    () =>
      ledger.customers.map((c) => ({
        ...c,
        balance: balancesMap.get(c.id) || 0,
      })),
    [ledger.customers, balancesMap]
  );

  const recentTransactions = useMemo(
    () =>
      [...ledger.transactions].sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      ),
    [ledger.transactions]
  );

  const dailyMetrics = useMemo(
    () => computeDailyMetrics(ledger.customers, ledger.transactions),
    [ledger.customers, ledger.transactions]
  );

  const speakAsync = useCallback(async (text, fallbackEnglishText) => {
    const activeLang = langRef.current;
    const code = LANGUAGES[activeLang]?.speechLang || 'en-IN';
    const useFallback = activeLang !== 'en' && fallbackEnglishText && !hasVoiceForLang(code);
    const spokenText = useFallback ? fallbackEnglishText : text;
    const spokenCode = useFallback ? 'en-IN' : code;

    setIsSpeaking(true);
    try {
      await speakText(spokenText, spokenCode);
    } finally {
      setIsSpeaking(false);
    }
  }, []);

  const stopAllAudio = useCallback(() => {
    activeRecIdRef.current += 1;
    recognizerRef.current?.abort();
    recognizerRef.current = null;
    setIsListening(false);
    setIsListeningConfirm(false);
    stopSpeaking();
    setIsSpeaking(false);
  }, []);

  const commitDraftEntry = useCallback(
    (draft, viaVoice = false) => {
      if (!draft || !draft.customerName?.trim() || !(Number(draft.amount) > 0)) {
        return;
      }

      stopAllAudio();
      const cleanName = draft.customerName.trim();
      const amount = Math.round(Number(draft.amount));
      const txId = `tx-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

      let customerId = draft.matchedCustomer?.id;
      let createdNewCustomer = false;

      if (!customerId) {
        const existingByName = ledgerRef.current.customers.find(
          (c) => c.name.toLowerCase() === cleanName.toLowerCase()
        );
        if (existingByName) {
          customerId = existingByName.id;
        } else {
          customerId = `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
          createdNewCustomer = true;
        }
      }

      const newTx = {
        id: txId,
        customerId,
        customerName: draft.matchedCustomer?.name || cleanName,
        type: draft.type === 'payment' ? 'payment' : 'credit',
        amount,
        note: viaVoice ? 'Voice entry' : 'Manual/confirmed entry',
        createdAt: new Date().toISOString(),
      };

      setLedger((prev) => ({
        customers: createdNewCustomer
          ? [
              ...prev.customers,
              {
                id: customerId,
                name: cleanName,
                preferredLang: langRef.current,
                phone: '',
                createdAt: new Date().toISOString(),
              },
            ]
          : prev.customers,
        transactions: [newTx, ...prev.transactions],
      }));

      setUndoStack((prev) => [...prev, { txId, createdCustomerId: createdNewCustomer ? customerId : null }]);
      setPendingDraft(null);
      setPendingClarification(null);
      setClarificationQuestion('');
      setInterimConfirmText('');

      const prompts = getSpokenPrompts(langRef.current);
      const enPrompts = getSpokenPrompts('en');
      const reply = prompts.saved(newTx.customerName, amount, newTx.type);
      const enReply = enPrompts.saved(newTx.customerName, amount, newTx.type);
      setSpokenFeedback(reply);
      speakAsync(reply, enReply);
    },
    [speakAsync, stopAllAudio]
  );

  const cancelDraft = useCallback(() => {
    stopAllAudio();
    setPendingDraft(null);
    setInterimConfirmText('');
    const prompts = getSpokenPrompts(langRef.current);
    const enPrompts = getSpokenPrompts('en');
    setSpokenFeedback(prompts.cancelled);
    speakAsync(prompts.cancelled, enPrompts.cancelled);
  }, [speakAsync, stopAllAudio]);

  const startConfirmationListener = useCallback(() => {
    if (!isSpeechRecognitionSupported() || !pendingDraftRef.current) return;

    const hadPrevious = Boolean(recognizerRef.current);
    activeRecIdRef.current += 1;
    const recId = activeRecIdRef.current;
    recognizerRef.current?.abort();
    recognizerRef.current = null;
    setIsListeningConfirm(true);
    setInterimConfirmText('');

    const rec = createSpeechRecognizer({
      lang: LANGUAGES[langRef.current]?.speechLang || 'en-IN',
      onInterim: (text) => {
        if (recId !== activeRecIdRef.current) return;
        setInterimConfirmText(text);
      },
      onFinal: async (text) => {
        if (recId !== activeRecIdRef.current) return;
        recognizerRef.current = null;
        setIsListeningConfirm(false);
        setInterimConfirmText('');
        const current = pendingDraftRef.current;
        if (!current) return;

        const decision = parseConfirmationCommand(text);
        if (decision === 'confirm') {
          commitDraftEntry(current, true);
          return;
        }
        if (decision === 'reject') {
          cancelDraft();
          return;
        }

        const prompts = getSpokenPrompts(langRef.current);
        const enPrompts = getSpokenPrompts('en');
        const editResult = parseVoiceEdit(text, current, ledgerRef.current.customers);
        if (editResult.changed) {
          setPendingDraft(editResult.draft);
          pendingDraftRef.current = editResult.draft;
          await speakAsync(
            prompts.confirmAsk(
              editResult.draft.customerName,
              editResult.draft.amount,
              editResult.draft.type
            ),
            enPrompts.confirmAsk(
              editResult.draft.customerName,
              editResult.draft.amount,
              editResult.draft.type
            )
          );
          if (pendingDraftRef.current) {
            startConfirmationListener();
          }
          return;
        }

        await speakAsync(prompts.confirmRetry, enPrompts.confirmRetry);
        if (pendingDraftRef.current) {
          startConfirmationListener();
        }
      },
      onError: () => {
        if (recId !== activeRecIdRef.current) return;
        recognizerRef.current = null;
        setIsListeningConfirm(false);
      },
      onEnd: () => {
        if (recId !== activeRecIdRef.current) return;
        recognizerRef.current = null;
        setIsListeningConfirm(false);
      },
    });

    recognizerRef.current = rec;
    if (hadPrevious) {
      setTimeout(() => {
        if (recId === activeRecIdRef.current) rec?.start();
      }, 140);
    } else {
      rec?.start();
    }
  }, [cancelDraft, commitDraftEntry, speakAsync]);

  const startMainListener = useCallback(
    (onTranscriptReady, overrideSpeechLang) => {
      if (!isSpeechRecognitionSupported()) return;

      const hadPrevious = Boolean(recognizerRef.current);
      stopAllAudio();
      const recId = activeRecIdRef.current;
      setMicError(null);
      setMicErrorDetail('');
      setVoiceStatusMsg('');
      setInterimTranscript('');
      setIsListening(true);

      const rec = createSpeechRecognizer({
        lang: overrideSpeechLang || LANGUAGES[langRef.current]?.speechLang || 'en-IN',
        onInterim: (text) => {
          if (recId !== activeRecIdRef.current) return;
          setInterimTranscript(text);
        },
        onFinal: (text) => {
          if (recId !== activeRecIdRef.current) return;
          recognizerRef.current = null;
          setIsListening(false);
          setInterimTranscript('');
          setLastTranscript(text);
          onTranscriptReady(text, true);
        },
        onError: (errType, rawErr) => {
          if (recId !== activeRecIdRef.current) return;
          recognizerRef.current = null;
          setIsListening(false);

          // If regional language pack isn't supported, transparently fall back to en-IN
          if (errType === 'language-not-supported' && !overrideSpeechLang) {
            startMainListener(onTranscriptReady, 'en-IN');
            return;
          }

          const curLabels = UI_TEXT[langRef.current] || UI_TEXT.en;
          const enLabels = UI_TEXT.en;
          if (errType === 'mic-blocked' || errType === 'no-mic') {
            setMicError(errType);
            setMicErrorDetail(rawErr || errType);
            speakAsync(curLabels.micBlockedDesc, enLabels.micBlockedDesc);
          } else if (errType === 'network') {
            setMicError(errType);
            setMicErrorDetail(rawErr || 'network');
            const msg = navigator.onLine ? curLabels.micNetworkDesc : curLabels.offlineVoiceDesc;
            const enMsg = navigator.onLine ? enLabels.micNetworkDesc : enLabels.offlineVoiceDesc;
            speakAsync(msg, enMsg);
          } else if (errType === 'no-speech') {
            setVoiceStatusMsg(curLabels.noSpeechMsg);
            speakAsync(curLabels.noSpeechMsg, enLabels.noSpeechMsg);
          } else if (errType !== 'aborted') {
            setVoiceStatusMsg(`${curLabels.noisyMsg} (${rawErr || errType})`);
            speakAsync(curLabels.noisyMsg, enLabels.noisyMsg);
          }
        },
        onEnd: () => {
          if (recId !== activeRecIdRef.current) return;
          recognizerRef.current = null;
          setIsListening(false);
        },
      });

      recognizerRef.current = rec;
      if (hadPrevious) {
        setTimeout(() => {
          if (recId === activeRecIdRef.current) rec?.start();
        }, 140);
      } else {
        rec?.start();
      }
    },
    [speakAsync, stopAllAudio]
  );

  const handleParsedTranscript = useCallback(
    async (transcript, initiatedByVoice = false) => {
      const clean = (transcript || '').trim();
      if (!clean) return;

      setLastTranscript(clean);
      setVoiceStatusMsg('');
      const prompts = getSpokenPrompts(langRef.current);
      const enPrompts = getSpokenPrompts('en');

      const parsed = pendingClarificationRef.current
        ? mergeClarification(pendingClarificationRef.current, clean, ledgerRef.current.customers)
        : await parseSpeech(clean, { existingCustomers: ledgerRef.current.customers });

      if (parsed.intent === 'summary') {
        pendingClarificationRef.current = null;
        setPendingClarification(null);
        setClarificationQuestion('');
        setSelectedCustomerId(null);
        setActiveTab('summary');

        const metrics = computeDailyMetrics(
          ledgerRef.current.customers,
          ledgerRef.current.transactions
        );
        const summaryData = {
          sales: metrics.todaySales,
          credit: metrics.todayCredit,
          collected: metrics.todayCollected,
          topDebtors: metrics.topDebtors,
        };
        const readout = prompts.summaryReadout(summaryData);
        const enReadout = enPrompts.summaryReadout(summaryData);
        setSpokenFeedback(readout);
        speakAsync(readout, enReadout);
        return;
      }

      if (parsed.intent === 'balance') {
        pendingClarificationRef.current = null;
        setPendingClarification(null);
        setClarificationQuestion('');

        const balMap = computeCustomerBalances(
          ledgerRef.current.customers,
          ledgerRef.current.transactions
        );

        const targetCustomer =
          parsed.matchedCustomer ||
          ledgerRef.current.customers.find(
            (c) => c.name.toLowerCase() === parsed.customerName.toLowerCase()
          );

        if (!targetCustomer) {
          const msg = prompts.customerNotFound(parsed.customerName);
          const enMsg = enPrompts.customerNotFound(parsed.customerName);
          setSpokenFeedback(msg);
          speakAsync(msg, enMsg);
          return;
        }

        const bal = balMap.get(targetCustomer.id) || 0;
        let msg;
        let enMsg;
        if (bal > 0) {
          msg = prompts.balanceOwed(targetCustomer.name, bal);
          enMsg = enPrompts.balanceOwed(targetCustomer.name, bal);
        } else if (bal < 0) {
          msg = prompts.balanceAdvance(targetCustomer.name, Math.abs(bal));
          enMsg = enPrompts.balanceAdvance(targetCustomer.name, Math.abs(bal));
        } else {
          msg = prompts.balanceSettled(targetCustomer.name);
          enMsg = enPrompts.balanceSettled(targetCustomer.name);
        }

        setSpokenFeedback(msg);
        setSelectedCustomerId(targetCustomer.id);
        setActiveTab('customers');
        speakAsync(msg, enMsg);
        return;
      }

      if (parsed.intent === 'credit' || parsed.intent === 'payment') {
        pendingClarificationRef.current = null;
        setPendingClarification(null);
        setClarificationQuestion('');

        const draft = {
          customerName: parsed.customerName,
          matchedCustomer: parsed.matchedCustomer || null,
          amount: parsed.amount,
          type: parsed.type || parsed.intent,
          raw: clean,
        };
        setPendingDraft(draft);
        pendingDraftRef.current = draft;

        const askText = prompts.confirmAsk(draft.customerName, draft.amount, draft.type);
        const enAskText = enPrompts.confirmAsk(draft.customerName, draft.amount, draft.type);
        await speakAsync(askText, enAskText);

        // Auto-listen for "haan" / "yes" when initiated by voice so flow completes in <10s
        if (initiatedByVoice && pendingDraftRef.current) {
          startConfirmationListener();
        }
        return;
      }

      if (parsed.intent === 'clarify') {
        pendingClarificationRef.current = parsed;
        setPendingClarification(parsed);
        let question = prompts.askUnclear;
        let enQuestion = enPrompts.askUnclear;
        if (parsed.missing === 'name') {
          question =
            parsed.pendingIntent === 'balance'
              ? prompts.askUnclear
              : prompts.askName(parsed.amount, parsed.type);
          enQuestion =
            parsed.pendingIntent === 'balance'
              ? enPrompts.askUnclear
              : enPrompts.askName(parsed.amount, parsed.type);
        } else if (parsed.missing === 'amount') {
          question = prompts.askAmount(parsed.customerName, parsed.type);
          enQuestion = enPrompts.askAmount(parsed.customerName, parsed.type);
        } else if (parsed.missing === 'type') {
          question = prompts.askType(parsed.customerName, parsed.amount);
          enQuestion = enPrompts.askType(parsed.customerName, parsed.amount);
        }

        setClarificationQuestion(question);
        await speakAsync(question, enQuestion);
        if (initiatedByVoice) {
          startMainListener(handleParsedTranscript);
        }
        return;
      }

      // Unknown / unclear speech — ask instead of guessing
      pendingClarificationRef.current = null;
      setPendingClarification(null);
      setClarificationQuestion(prompts.askUnclear);
      await speakAsync(prompts.askUnclear, enPrompts.askUnclear);
    },
    [speakAsync, startConfirmationListener, startMainListener]
  );

  const handleMicClick = () => {
    if (isListening) {
      recognizerRef.current?.stop();
      return;
    }
    startMainListener(handleParsedTranscript);
  };

  const handleUndoLast = () => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setLedger((prev) => {
      const remainingTx = prev.transactions.filter((tx) => tx.id !== last.txId);
      const remainingCustomers =
        last.createdCustomerId &&
        !remainingTx.some((tx) => tx.customerId === last.createdCustomerId)
          ? prev.customers.filter((c) => c.id !== last.createdCustomerId)
          : prev.customers;
      return {
        customers: remainingCustomers,
        transactions: remainingTx,
      };
    });
    setSpokenFeedback(labels.undidMessage);
    speakAsync(labels.undidMessage, UI_TEXT.en.undidMessage);
  };

  const handleReadSummaryAloud = () => {
    const prompts = getSpokenPrompts(lang);
    const enPrompts = getSpokenPrompts('en');
    const summaryData = {
      sales: dailyMetrics.todaySales,
      credit: dailyMetrics.todayCredit,
      collected: dailyMetrics.todayCollected,
      topDebtors: dailyMetrics.topDebtors,
    };
    speakAsync(prompts.summaryReadout(summaryData), enPrompts.summaryReadout(summaryData));
  };

  const handleSelectCustomer = (customerId) => {
    setSelectedCustomerId(customerId);
    setActiveTab('customers');
  };

  const handleChangeCustomerPreferredLang = (customerId, newLang) => {
    setLedger((prev) => ({
      ...prev,
      customers: prev.customers.map((c) =>
        c.id === customerId ? { ...c, preferredLang: newLang } : c
      ),
    }));
  };

  const handleSpeakCustomerBalance = (name, bal) => {
    const prompts = getSpokenPrompts(lang);
    const enPrompts = getSpokenPrompts('en');
    const msg =
      bal > 0
        ? prompts.balanceOwed(name, bal)
        : bal < 0
        ? prompts.balanceAdvance(name, Math.abs(bal))
        : prompts.balanceSettled(name);
    const enMsg =
      bal > 0
        ? enPrompts.balanceOwed(name, bal)
        : bal < 0
        ? enPrompts.balanceAdvance(name, Math.abs(bal))
        : enPrompts.balanceSettled(name);
    speakAsync(msg, enMsg);
  };

  const handleResetDemo = () => {
    stopAllAudio();
    const fresh = resetToDemoState();
    setLedger(fresh);
    setUndoStack([]);
    pendingDraftRef.current = null;
    pendingClarificationRef.current = null;
    setPendingDraft(null);
    setPendingClarification(null);
    setClarificationQuestion('');
    setLastTranscript('');
    setSpokenFeedback('');
    setSelectedCustomerId(null);
  };

  const selectedCustomer = useMemo(
    () => ledger.customers.find((c) => c.id === selectedCustomerId) || null,
    [ledger.customers, selectedCustomerId]
  );

  const selectedCustomerTransactions = useMemo(() => {
    if (!selectedCustomer) return [];
    return recentTransactions.filter((tx) => tx.customerId === selectedCustomer.id);
  }, [recentTransactions, selectedCustomer]);

  return (
    <div className="min-h-screen bg-slate-50 pb-24">
      <Header
        lang={lang}
        onChangeLang={(next) => {
          stopAllAudio();
          setLang(next);
        }}
        onOpenSettings={() => setSettingsOpen(true)}
        title={labels.appName}
      />

      {!isOnline && (
        <div className="bg-amber-100 border-b border-amber-200 px-3 py-1.5 text-center">
          <p className="mx-auto flex max-w-md items-center justify-center gap-1.5 text-xs font-bold text-amber-900">
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            <span>{labels.offlineBanner}</span>
          </p>
        </div>
      )}

      <main className="mx-auto max-w-md px-3.5 pt-4">
        {activeTab === 'home' && (
          <HomeScreen
            todaySales={dailyMetrics.todaySales}
            todayCredit={dailyMetrics.todayCredit}
            recentTransactions={recentTransactions}
            canUndo={undoStack.length > 0}
            onUndo={handleUndoLast}
            onSelectCustomer={handleSelectCustomer}
            spokenFeedback={spokenFeedback}
            labels={labels}
            micProps={{
              isListening,
              isSpeaking,
              interimTranscript,
              lastTranscript,
              voiceStatusMsg,
              micError,
              micErrorDetail,
              speechSupported,
              isOnline,
              clarificationQuestion,
              onMicClick: handleMicClick,
              onSubmitText: (text) => {
                primeSpeechSynthesis();
                handleParsedTranscript(text, false);
              },
            }}
          />
        )}

        {activeTab === 'customers' && !selectedCustomer && (
          <CustomersScreen
            customersWithBalances={customersWithBalances}
            onSelectCustomer={handleSelectCustomer}
            labels={labels}
          />
        )}

        {activeTab === 'customers' && selectedCustomer && (
          <CustomerDetailScreen
            customer={selectedCustomer}
            balance={balancesMap.get(selectedCustomer.id) || 0}
            transactions={selectedCustomerTransactions}
            onBack={() => setSelectedCustomerId(null)}
            onChangePreferredLang={handleChangeCustomerPreferredLang}
            onSpeakBalance={handleSpeakCustomerBalance}
            labels={labels}
          />
        )}

        {activeTab === 'summary' && (
          <SummaryScreen
            metrics={dailyMetrics}
            isSpeaking={isSpeaking}
            onReadAloud={handleReadSummaryAloud}
            onStopReading={stopAllAudio}
            onSelectCustomer={handleSelectCustomer}
            labels={labels}
          />
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          if (tab !== 'customers') {
            setSelectedCustomerId(null);
          }
        }}
        labels={labels}
      />

      <ConfirmationCard
        draft={pendingDraft}
        isListeningConfirm={isListeningConfirm}
        interimConfirmText={interimConfirmText}
        onConfirm={(draft) => commitDraftEntry(draft, false)}
        onCancel={cancelDraft}
        onUpdateDraft={(next) => setPendingDraft(next)}
        onListenConfirm={startConfirmationListener}
        labels={labels}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        onResetDemo={handleResetDemo}
        labels={labels}
      />
    </div>
  );
}

export default App;
