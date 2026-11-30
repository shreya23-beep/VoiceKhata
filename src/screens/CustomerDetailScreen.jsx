import { useState } from 'react';
import {
  ArrowLeft,
  MessageCircle,
  Copy,
  Check,
  Volume2,
} from 'lucide-react';
import { TransactionRow } from '../components/TransactionRow';
import { LANGUAGES, buildReminderMessage } from '../i18n/translations';
import { buildWhatsAppUrl, formatCurrency, formatDateTime } from '../utils/formatters';

export function CustomerDetailScreen({
  customer,
  balance,
  transactions,
  onBack,
  onChangePreferredLang,
  onSpeakBalance,
  labels,
}) {
  const [copied, setCopied] = useState(false);

  if (!customer) return null;

  const isOwed = balance > 0;
  const reminderLang = customer.preferredLang || 'hi';
  const reminderText = buildReminderMessage(customer.name, balance, reminderLang);
  const whatsappUrl = buildWhatsAppUrl(reminderText);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reminderText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  return (
    <div className="space-y-4">
      {/* Back Row */}
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-2 text-sm font-bold text-slate-700 shadow-xs hover:bg-slate-50 cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>{labels.back}</span>
      </button>

      {/* Balance Card */}
      <div
        className={`rounded-3xl p-5 shadow-sm border ${
          isOwed
            ? 'bg-gradient-to-br from-red-50 to-white border-red-200'
            : 'bg-gradient-to-br from-emerald-50 to-white border-emerald-200'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">{customer.name}</h2>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-500">
              {labels.currentBalance}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onSpeakBalance(customer.name, balance)}
            aria-label="Speak balance"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white border border-slate-200 text-blue-700 shadow-xs hover:bg-blue-50 cursor-pointer"
          >
            <Volume2 className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-2 flex items-baseline gap-2.5">
          <span
            className={`text-4xl font-extrabold ${
              isOwed ? 'text-red-600' : 'text-emerald-600'
            }`}
          >
            {formatCurrency(Math.abs(balance))}
          </span>
          <span
            className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
              isOwed
                ? 'bg-red-100 text-red-800'
                : 'bg-emerald-100 text-emerald-800'
            }`}
          >
            {isOwed ? labels.owed : balance < 0 ? labels.advance : labels.settled}
          </span>
        </div>

        {/* Send Reminder Section */}
        {isOwed && (
          <div className="mt-4 pt-4 border-t border-red-200/70 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-600">{labels.reminderLang}</span>
              <div className="flex items-center gap-1 rounded-xl bg-white p-0.5 border border-slate-200">
                {[LANGUAGES.kn, LANGUAGES.hi, LANGUAGES.en].map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => onChangePreferredLang(customer.id, l.code)}
                    className={`rounded-lg px-2 py-1 text-[11px] font-bold cursor-pointer ${
                      reminderLang === l.code
                        ? 'bg-blue-700 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {l.nativeLabel}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-2xl bg-white/90 border border-slate-200 p-3 text-xs font-medium text-slate-700 leading-relaxed">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                {labels.reminderPreview}
              </p>
              “{reminderText}”
            </div>

            <div className="flex gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-emerald-600 py-3.5 px-4 text-sm font-extrabold text-white shadow-sm hover:bg-emerald-700 active:scale-95"
              >
                <MessageCircle className="h-5 w-5" />
                <span>{labels.sendReminder}</span>
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white px-3.5 py-3.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                {copied ? (
                  <Check className="h-4 w-4 text-emerald-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                <span>{copied ? labels.copied : labels.copyMessage}</span>
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Transaction History */}
      <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80">
        <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-700 mb-3">
          {labels.transactionHistory}
        </h3>

        {transactions.length === 0 ? (
          <p className="py-6 text-center text-sm font-medium text-slate-400">
            {labels.noTransactions}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {transactions.map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <li key={tx.id}>
                  <TransactionRow
                    tx={tx}
                    title={isCredit ? labels.creditGiven : labels.paymentReceived}
                    subtitle={`${formatDateTime(tx.createdAt)}${tx.note ? ` · ${tx.note}` : ''}`}
                    labels={labels}
                    compact
                  />
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
