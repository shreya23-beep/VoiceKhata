import { useMemo, useState } from 'react';
import { Search, ChevronRight, X } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export function CustomersScreen({ customersWithBalances, onSelectCustomer, labels }) {
  const [query, setQuery] = useState('');

  const sortedCustomers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...customersWithBalances]
      .filter((c) => !q || c.name.toLowerCase().includes(q))
      .sort((a, b) => b.balance - a.balance || a.name.localeCompare(b.name));
  }, [customersWithBalances, query]);

  return (
    <div className="space-y-3">
      {/* Search Bar */}
      <div className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={labels.searchCustomers}
          aria-label={labels.searchCustomers}
          className="w-full rounded-2xl border border-slate-200 bg-white py-3.5 pl-11 pr-10 text-base font-medium text-slate-900 shadow-xs placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Customer List sorted by highest amount owed */}
      <div className="rounded-2xl bg-white shadow-xs border border-slate-200/80 overflow-hidden">
        {sortedCustomers.length === 0 ? (
          <p className="py-10 text-center text-sm font-medium text-slate-400">
            {labels.noCustomers}
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {sortedCustomers.map((customer) => {
              const isOwed = customer.balance > 0;
              const isAdvance = customer.balance < 0;
              return (
                <li key={customer.id}>
                  <button
                    type="button"
                    onClick={() => onSelectCustomer(customer.id)}
                    className="flex w-full items-center justify-between px-4 py-4 text-left hover:bg-blue-50/40 active:bg-blue-50 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-extrabold ${
                          isOwed
                            ? 'bg-red-100 text-red-700'
                            : 'bg-emerald-100 text-emerald-700'
                        }`}
                      >
                        {customer.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-base font-bold text-slate-900">
                          {customer.name}
                        </p>
                        <span
                          className={`inline-block text-xs font-semibold ${
                            isOwed ? 'text-red-600' : 'text-emerald-600'
                          }`}
                        >
                          {isOwed ? labels.owed : isAdvance ? labels.advance : labels.settled}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-lg font-extrabold ${
                          isOwed ? 'text-red-600' : 'text-emerald-600'
                        }`}
                      >
                        {formatCurrency(Math.abs(customer.balance))}
                      </span>
                      <ChevronRight className="h-5 w-5 text-slate-300" />
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
