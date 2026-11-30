import { Home, Users, BarChart3 } from 'lucide-react';

export function BottomNav({ activeTab, onSelectTab, labels }) {
  const items = [
    { id: 'home', label: labels.navHome, Icon: Home },
    { id: 'customers', label: labels.navCustomers, Icon: Users },
    { id: 'summary', label: labels.navSummary, Icon: BarChart3 },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-30 border-t border-slate-200 bg-white/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid max-w-md grid-cols-3">
        {items.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              className={`flex flex-col items-center justify-center gap-1 py-2.5 px-2 transition-colors cursor-pointer ${
                active
                  ? 'text-blue-700 font-bold'
                  : 'text-slate-500 hover:text-slate-800 font-medium'
              }`}
            >
              <div
                className={`flex h-8 w-14 items-center justify-center rounded-full transition-colors ${
                  active ? 'bg-blue-100 text-blue-700' : ''
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.4 : 2} />
              </div>
              <span className="text-xs leading-none">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
