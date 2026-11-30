import { useState } from 'react';
import { Mic, MicOff, Keyboard, Send, Volume2, AlertTriangle } from 'lucide-react';

export function MicButton({
  isListening,
  isSpeaking,
  interimTranscript,
  lastTranscript,
  voiceStatusMsg,
  micError,
  micErrorDetail,
  speechSupported,
  isOnline = true,
  clarificationQuestion,
  onMicClick,
  onSubmitText,
  labels,
}) {
  const [showTextInput, setShowTextInput] = useState(!speechSupported);
  const [textValue, setTextValue] = useState('');

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const trimmed = textValue.trim();
    if (!trimmed) return;
    onSubmitText(trimmed);
    setTextValue('');
  };

  const hasMicAlert =
    !speechSupported ||
    micError === 'mic-blocked' ||
    micError === 'no-mic' ||
    micError === 'network';

  const showFallbackForm = showTextInput || hasMicAlert || !isOnline;

  return (
    <div className="flex flex-col items-center">
      {/* Mic Permission / Unsupported / Network Alert */}
      {hasMicAlert && (
        <div className="mb-4 w-full rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950 shadow-xs">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
            <div className="text-sm">
              <p className="font-bold">
                {!speechSupported
                  ? labels.micUnsupportedTitle
                  : micError === 'network'
                  ? labels.micNetworkTitle
                  : labels.micBlockedTitle}
              </p>
              <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
                {!speechSupported
                  ? labels.micUnsupportedDesc
                  : micError === 'network'
                  ? !isOnline
                    ? labels.offlineVoiceDesc
                    : labels.micNetworkDesc
                  : labels.micBlockedDesc}
              </p>
              {micErrorDetail && (
                <p className="mt-1 text-[11px] font-mono text-amber-700">
                  Browser speech error: {micErrorDetail}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Clarification Question Banner */}
      {clarificationQuestion && (
        <div className="mb-4 w-full rounded-2xl border-2 border-blue-400 bg-blue-50 px-4 py-3 text-blue-950 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-blue-700">
            <Volume2 className="h-4 w-4 shrink-0" />
            <span>{labels.speakClarify}</span>
          </div>
          <p className="mt-1 text-base font-semibold leading-snug">{clarificationQuestion}</p>
        </div>
      )}

      {/* Centerpiece Microphone Button */}
      <div className="relative my-2 flex items-center justify-center">
        {isListening && (
          <>
            <span className="mic-pulse-ring absolute h-32 w-32 rounded-full bg-blue-400/50 pointer-events-none" />
            <span className="mic-pulse-ring-delayed absolute h-32 w-32 rounded-full bg-blue-300/40 pointer-events-none" />
          </>
        )}

        <button
          type="button"
          onClick={onMicClick}
          disabled={!speechSupported}
          aria-label={isListening ? labels.listening : labels.tapToSpeak}
          className={`relative z-10 flex h-28 w-28 flex-col items-center justify-center rounded-full shadow-lg transition-all active:scale-95 cursor-pointer ${
            !speechSupported
              ? 'bg-slate-200 text-slate-500 cursor-not-allowed shadow-none'
              : isListening
              ? 'bg-red-600 text-white ring-4 ring-red-200'
              : isSpeaking
              ? 'bg-blue-500 text-white ring-4 ring-blue-200'
              : 'bg-blue-700 text-white hover:bg-blue-800 ring-4 ring-blue-100'
          }`}
        >
          {!speechSupported ? (
            <MicOff className="h-10 w-10" />
          ) : (
            <Mic className={`h-11 w-11 ${isListening ? 'animate-pulse' : ''}`} />
          )}
        </button>
      </div>

      {/* Primary Voice Status */}
      <p
        className={`mt-2 text-center text-base font-bold ${
          isListening ? 'text-red-600' : 'text-blue-900'
        }`}
      >
        {isListening ? labels.listening : labels.tapToSpeak}
      </p>

      {/* Live Interim / Final Transcript Bubble */}
      {(interimTranscript || lastTranscript) && (
        <div className="mt-2.5 w-full rounded-xl bg-white border border-blue-100 px-3.5 py-2.5 text-center shadow-xs">
          <p className="text-sm font-medium text-slate-800">
            “{interimTranscript || lastTranscript}”
          </p>
        </div>
      )}

      {/* No-speech / Noise / General Feedback Banner */}
      {voiceStatusMsg && (
        <div className="mt-2.5 w-full rounded-xl bg-slate-100 border border-slate-200 px-3.5 py-2 text-center text-xs font-semibold text-slate-700">
          {voiceStatusMsg}
        </div>
      )}

      {/* Toggle or Always-Available Text Fallback */}
      <div className="mt-3 w-full">
        {!showFallbackForm ? (
          <button
            type="button"
            onClick={() => setShowTextInput(true)}
            className="mx-auto flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
          >
            <Keyboard className="h-3.5 w-3.5" />
            <span>{labels.typeInstead}</span>
          </button>
        ) : (
          <form onSubmit={handleFormSubmit} className="mt-1 flex items-center gap-2">
            <input
              type="text"
              value={textValue}
              onChange={(e) => setTextValue(e.target.value)}
              placeholder={labels.typePlaceholder}
              aria-label={labels.typeInstead}
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            />
            <button
              type="submit"
              className="flex items-center gap-1 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-800 active:scale-95 cursor-pointer"
            >
              <Send className="h-4 w-4" />
              <span>{labels.send}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
