import { useState } from 'react';
import { Check, Mic, Pencil, X, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export function ConfirmationCard({
  draft,
  isListeningConfirm,
  interimConfirmText,
  onConfirm,
  onCancel,
  onUpdateDraft,
  onListenConfirm,
  labels,
}) {
  const [editing, setEditing] = useState(false);

  if (!draft) return null;

  const isCredit = draft.type === 'credit';
  const isValid = Boolean(draft.customerName?.trim()) && Number(draft.amount) > 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] p-0 sm:items-center sm:p-4"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl border border-slate-200 animate-in">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 id="confirm-title" className="text-lg font-extrabold text-slate-900">
              {labels.confirmEntry}
            </h2>
            <p className="text-xs font-medium text-blue-700 mt-0.5">{labels.confirmPrompt}</p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label={labels.cancel}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Voice Confirm Status Pill */}
        <div className="mt-3 flex items-center justify-between gap-2 rounded-2xl bg-blue-50 border border-blue-100 px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold text-blue-900 min-w-0">
            <span
              className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                isListeningConfirm ? 'bg-red-500 animate-ping' : 'bg-blue-600'
              }`}
            />
            <span className="truncate">
              {isListeningConfirm
                ? interimConfirmText
                  ? `“${interimConfirmText}”`
                  : labels.listeningConfirm
                : labels.confirmPrompt}
            </span>
          </div>
          <button
            type="button"
            onClick={onListenConfirm}
            className={`flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
              isListeningConfirm
                ? 'bg-red-600 text-white'
                : 'bg-blue-700 text-white hover:bg-blue-800'
            }`}
          >
            <Mic className="h-3.5 w-3.5" />
            <span>{labels.speakConfirm}</span>
          </button>
        </div>

        {/* Extracted Details or Inline Edit Mode */}
        {!editing ? (
          <div className="mt-4 space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {labels.customerName}
              </span>
              <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                {draft.matchedCustomer ? labels.existingCustomerBadge : labels.newCustomerBadge}
              </span>
            </div>
            <p className="text-xl font-extrabold text-slate-900">{draft.customerName}</p>

            <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/80">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {labels.amount}
                </p>
                <p className="mt-1 text-2xl font-extrabold text-slate-900">
                  {formatCurrency(draft.amount)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {labels.entryType}
                </p>
                <div
                  className={`mt-1 inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-xs font-extrabold ${
                    isCredit
                      ? 'bg-red-100 text-red-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {isCredit ? (
                    <ArrowUpRight className="h-4 w-4" />
                  ) : (
                    <ArrowDownLeft className="h-4 w-4" />
                  )}
                  <span>{isCredit ? labels.creditGiven : labels.paymentReceived}</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-4 space-y-3 rounded-2xl border border-blue-200 bg-blue-50/40 p-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {labels.customerName}
              </label>
              <input
                type="text"
                value={draft.customerName}
                onChange={(e) =>
                  onUpdateDraft({
                    ...draft,
                    customerName: e.target.value,
                    matchedCustomer: null,
                  })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-base font-bold text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {labels.amount}
              </label>
              <input
                type="number"
                min="1"
                inputMode="numeric"
                value={draft.amount || ''}
                onChange={(e) =>
                  onUpdateDraft({
                    ...draft,
                    amount: Math.max(0, Number(e.target.value)),
                  })
                }
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-lg font-extrabold text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {labels.entryType}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateDraft({ ...draft, type: 'credit' })}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold border cursor-pointer ${
                    isCredit
                      ? 'border-red-600 bg-red-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  <ArrowUpRight className="h-4 w-4" />
                  <span>{labels.creditGiven}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateDraft({ ...draft, type: 'payment' })}
                  className={`flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-xs font-extrabold border cursor-pointer ${
                    !isCredit
                      ? 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-300 bg-white text-slate-700'
                  }`}
                >
                  <ArrowDownLeft className="h-4 w-4" />
                  <span>{labels.paymentReceived}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons (Large, One-Handed Friendly) */}
        <div className="mt-5 grid grid-cols-3 gap-2.5">
          <button
            type="button"
            onClick={() => setEditing((v) => !v)}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-white py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-50 active:scale-95 cursor-pointer"
          >
            <Pencil className="h-4 w-4" />
            <span>{editing ? labels.close : labels.edit}</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="flex items-center justify-center gap-1.5 rounded-2xl border border-slate-300 bg-slate-100 py-3.5 text-sm font-bold text-slate-700 hover:bg-slate-200 active:scale-95 cursor-pointer"
          >
            <X className="h-4 w-4" />
            <span>{labels.cancel}</span>
          </button>

          <button
            type="button"
            disabled={!isValid}
            onClick={() => onConfirm(draft)}
            className="flex items-center justify-center gap-1.5 rounded-2xl bg-blue-700 py-3.5 text-sm font-extrabold text-white shadow-md hover:bg-blue-800 disabled:bg-slate-300 disabled:cursor-not-allowed active:scale-95 cursor-pointer"
          >
            <Check className="h-5 w-5" />
            <span>{labels.saveEntry}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
