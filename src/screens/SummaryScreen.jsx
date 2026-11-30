import { Volume2, Square, TrendingUp, ArrowUpRight, ArrowDownLeft, Award } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export function SummaryScreen({
  metrics,
  isSpeaking,
  onReadAloud,
  onStopReading,
  onSelectCustomer,
  labels,
}) {
  const { todaySales, todayCredit, todayCollected, topDebtors } = metrics;

  return (
    <div className="space-y-4">
      {/* Header Card + Read Aloud Button */}
      <div className="rounded-3xl bg-gradient-to-br from-blue-700 to-blue-900 p-5 text-white shadow-md">
        <div className="flex items-center justify-between gap-3">
          <div>
            <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-blue-100">
              {labels.todayLabel}
            </span>
            <h2 className="mt-1.5 text-2xl font-extrabold">{labels.dailySummary}</h2>
          </div>

          <button
            type="button"
            onClick={isSpeaking ? onStopReading : onReadAloud}
            className={`flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-extrabold shadow-sm active:scale-95 transition-colors cursor-pointer ${
              isSpeaking
                ? 'bg-red-500 text-white hover:bg-red-600'
                : 'bg-white text-blue-900 hover:bg-blue-50'
            }`}
          >
            {isSpeaking ? (
              <>
                <Square className="h-4 w-4 fill-current" />
                <span>{labels.stopReading}</span>
              </>
            ) : (
              <>
                <Volume2 className="h-5 w-5" />
                <span>{labels.readAloud}</span>
              </>
            )}
          </button>
        </div>

        {/* Total Sales Highlight */}
        <div className="mt-5 rounded-2xl bg-white/10 p-4 border border-white/15">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-100">
            <TrendingUp className="h-4 w-4" />
            <span>{labels.todaySales}</span>
          </div>
          <p className="mt-1 text-4xl font-extrabold tracking-tight">
            {formatCurrency(todaySales)}
          </p>
        </div>
      </div>

      {/* Credit Given & Money Collected Cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-2xl bg-white p-4 shadow-xs border border-red-100">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-red-700">
            <ArrowUpRight className="h-4 w-4" />
            <span>{labels.todayCredit}</span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-red-600">
            -{formatCurrency(todayCredit)}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-red-600">{labels.youGave}</p>
        </div>

        <div className="rounded-2xl bg-white p-4 shadow-xs border border-emerald-100">
          <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700">
            <ArrowDownLeft className="h-4 w-4" />
            <span>{labels.moneyCollected}</span>
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-600">
            +{formatCurrency(todayCollected)}
          </p>
          <p className="mt-0.5 text-xs font-semibold text-emerald-600">{labels.youGot}</p>
        </div>
      </div>

      {/* Top 3 Customers Who Owe */}
      <div className="rounded-2xl bg-white p-4 shadow-xs border border-slate-200/80">
        <div className="flex items-center gap-2 mb-3">
          <Award className="h-4 w-4 text-blue-700" />
          <h3 className="text-sm font-extrabold uppercase tracking-wide text-slate-700">
            {labels.topDebtors}
          </h3>
        </div>

        {topDebtors.length === 0 ? (
          <p className="py-6 text-center text-sm font-semibold text-emerald-600">
            {labels.allSettled}
          </p>
        ) : (
          <ul className="space-y-2.5">
            {topDebtors.map((cust, index) => (
              <li key={cust.id}>
                <button
                  type="button"
                  onClick={() => onSelectCustomer(cust.id)}
                  className="flex w-full items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 px-3.5 py-3 text-left hover:bg-blue-50/50 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-red-100 text-xs font-extrabold text-red-700">
                      #{index + 1}
                    </span>
                    <span className="truncate text-base font-bold text-slate-900">
                      {cust.name}
                    </span>
                  </div>
                  <span className="ml-2 shrink-0 text-lg font-extrabold text-red-600">
                    {formatCurrency(cust.balance)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
