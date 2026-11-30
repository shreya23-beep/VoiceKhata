import { Settings } from 'lucide-react';
import { LANGUAGES } from '../i18n/translations';

export function Header({ lang, onChangeLang, onOpenSettings, title }) {
  const langs = [LANGUAGES.kn, LANGUAGES.hi, LANGUAGES.en];

  return (
    <header className="sticky top-0 z-30 bg-blue-700 text-white shadow-sm">
      <div className="mx-auto flex max-w-md items-center justify-between gap-1.5 px-3 py-2.5">
        <div className="flex items-center gap-1.5 min-w-0">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/15 font-extrabold text-base tracking-tight">
            ₹
          </div>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-bold leading-tight whitespace-nowrap">{title || 'VoiceKhata'}</h1>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <div
            role="group"
            aria-label="Language selector"
            className="flex items-center rounded-xl bg-blue-800/70 p-0.5 border border-blue-500/40"
          >
            {langs.map((item) => {
              const active = lang === item.code;
              return (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => onChangeLang(item.code)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition-all cursor-pointer ${
                    active
                      ? 'bg-white text-blue-800 shadow-sm'
                      : 'text-blue-100 hover:text-white'
                  }`}
                >
                  {item.nativeLabel}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Settings"
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-800/60 text-blue-100 hover:bg-blue-600 hover:text-white transition-colors cursor-pointer"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
