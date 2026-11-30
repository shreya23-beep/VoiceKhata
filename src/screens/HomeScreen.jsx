import { Undo2, Volume2 } from 'lucide-react';
import { MicButton } from '../components/MicButton';
import { TransactionRow } from '../components/TransactionRow';
import { formatCurrency, formatTimeAgo } from '../utils/formatters';

export function HomeScreen({
  todaySales,
  todayCredit,
  recentTransactions,
  canUndo,
  onUndo,
  onSelectCustomer,
  micProps,
  spokenFeedback,
  labels,
}) {
  return (
    <div className="space-y-4">
      {/* Today's KPI Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white p-3.5 shadow-xs border border-blue-100">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {labels.todaySales}
          </p>
          <p className="mt-1 text-2xl font-extrabold text-blue-900">
            {formatCurrency(todaySales)}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-slate-400">{labels.salesSubtext}</p>
        </div>

        <div className="rounded-2xl bg-white p-3.5 shadow-xs border border-blue-100">
          <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
            {labels.todayCredit}
          </p>
          <p className="mt-1 text-2xl font-extrabold text-red-600">
            {formatCurrency(todayCredit)}
          </p>
          <p className="mt-0.5 text-[11px] font-medium text-slate-400">{labels.creditSubtext}</p>
        </div>
      </div>

      {/* Centerpiece Voice Panel */}
      <div className="rounded-3xl bg-gradient-to-b from-blue-50/90 to-white p-4 shadow-sm border border-blue-100">
        <MicButton {...micProps} labels={labels} />

        {/* Spoken Reply / Balance Answer Bubble */}
        {spokenFeedback && (
          <div className="mt-3 flex items-start gap-2.5 rounded-2xl bg-blue-700 px-3.5 py-2.5 text-white shadow-xs">
            <Volume2 className="h-4 w-4 shrink-0 mt-0.5 text-blue-200" />
            <p className="text-sm font-semibold leading-snug">{spokenFeedback}</p>
          </div>
        )}

        {/* Quick Voice Command Hints */}
        <div className="mt-3 pt-3 border-t border-blue-100/80">
          <p className="text-[11px] font-bold uppercase tracking-wide text-slate-400 text-center">
            {labels.trySaying}
          </p>
          <div className="mt-1.5 flex flex-wrap justify-center gap-1.5">
            {[labels.example1, labels.example2, labels.example3, labels.example4].map((ex, i) => (
              <button
                key={i}
                type="button"
                onClick={() => micProps.onSubmitText(ex.replace(/^"|"$/g, ''))}
                className="rounded-full bg-white border border-blue-100 px-2.5 py-1 text-[11px] font-semibold text-blue-800 hover:bg-blue-50 active:scale-95 cursor-pointer"
              >
                {ex}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Recent 5 Entries + Undo */}
      <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80">
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-700">
            {labels.recentEntries}
          </h2>
          {canUndo && (
            <button
              type="button"
              onClick={onUndo}
              className="flex items-center gap-1 rounded-xl bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200 active:scale-95 cursor-pointer"
            >
              <Undo2 className="h-3.5 w-3.5" />
              <span>{labels.undoLast}</span>
            </button>
          )}
        </div>

        {recentTransactions.length === 0 ? (
          <p className="py-6 text-center text-sm font-medium text-slate-400">
            {labels.noEntries}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {recentTransactions.slice(0, 5).map((tx) => {
              const isCredit = tx.type === 'credit';
              return (
                <li key={tx.id}>
                  <TransactionRow
                    tx={tx}
                    title={tx.customerName}
                    subtitle={`${isCredit ? labels.creditGiven : labels.paymentReceived} · ${formatTimeAgo(tx.createdAt)}`}
                    onClick={() => onSelectCustomer(tx.customerId)}
                    labels={labels}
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
