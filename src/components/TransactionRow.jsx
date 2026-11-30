import { ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

/**
 * Displays a single ledger entry from the shopkeeper's point of view:
 * Payment Received => green +₹X ("You got")
 * Credit Given => red -₹X ("You gave")
 */
export function TransactionRow({
  tx,
  subtitle,
  title,
  onClick,
  labels,
  compact = false,
}) {
  const isCredit = tx.type === 'credit';
  const sign = isCredit ? '-' : '+';
  const colorClass = isCredit ? 'text-red-600' : 'text-emerald-600';
  const badgeBgClass = isCredit
    ? 'bg-red-50 text-red-600'
    : 'bg-emerald-50 text-emerald-600';
  const directionLabel = isCredit ? labels.youGave : labels.youGot;

  const content = (
    <>
      <div className="flex items-center gap-3 min-w-0">
        <div
          className={`flex shrink-0 items-center justify-center rounded-xl ${badgeBgClass} ${
            compact ? 'h-9 w-9' : 'h-10 w-10'
          }`}
        >
          {isCredit ? (
            <ArrowUpRight className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
          ) : (
            <ArrowDownLeft className={compact ? 'h-4 w-4' : 'h-5 w-5'} />
          )}
        </div>
        <div className="min-w-0">
          <p className={`truncate font-bold text-slate-900 ${compact ? 'text-sm' : 'text-base'}`}>
            {title}
          </p>
          <p className="truncate text-xs font-medium text-slate-500">{subtitle}</p>
        </div>
      </div>

      <div className="ml-2 shrink-0 text-right">
        <p className={`text-base font-extrabold leading-tight ${colorClass}`}>
          {sign}
          {formatCurrency(tx.amount)}
        </p>
        <p className={`text-[11px] font-semibold leading-tight mt-0.5 ${colorClass}`}>
          {directionLabel}
        </p>
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-between py-3 text-left hover:bg-slate-50/80 rounded-xl px-1 transition-colors cursor-pointer"
      >
        {content}
      </button>
    );
  }

  return <div className="flex items-center justify-between py-3">{content}</div>;
}
