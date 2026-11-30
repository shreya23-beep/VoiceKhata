import { useState } from 'react';
import { RotateCcw, X, Check } from 'lucide-react';

export function SettingsModal({ isOpen, onClose, onResetDemo, labels }) {
  const [resetDone, setResetDone] = useState(false);

  if (!isOpen) return null;

  const handleReset = () => {
    onResetDemo();
    setResetDone(true);
    setTimeout(() => setResetDone(false), 2500);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 backdrop-blur-[2px] sm:items-center sm:p-4"
    >
      <div className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white p-5 shadow-2xl border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 id="settings-title" className="text-lg font-extrabold text-slate-900">
            {labels.settings}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={labels.close}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <h3 className="text-sm font-extrabold text-slate-900">{labels.resetDemo}</h3>
            <p className="mt-1 text-xs font-medium text-slate-600 leading-relaxed">
              {labels.resetDemoDesc}
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 py-3 px-4 text-sm font-extrabold text-white hover:bg-blue-800 active:scale-95 cursor-pointer"
            >
              {resetDone ? (
                <>
                  <Check className="h-4 w-4" />
                  <span>{labels.resetDone}</span>
                </>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4" />
                  <span>{labels.resetDemo}</span>
                </>
              )}
            </button>
          </div>

          <p className="text-center text-xs font-medium text-slate-400">{labels.voiceTip}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-4 w-full rounded-2xl bg-slate-100 py-3 text-sm font-bold text-slate-700 hover:bg-slate-200 cursor-pointer"
        >
          {labels.close}
        </button>
      </div>
    </div>
  );
}
