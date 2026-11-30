// Web Speech API wrapper for Voice Input (SpeechRecognition) & Spoken Replies (speechSynthesis)

let lastCancelAt = 0;
let activeUtterance = null; // Prevent Chromium GC from cutting off long utterances
let primed = false;

export function isSpeechRecognitionSupported() {
  if (typeof window === 'undefined') return false;
  return Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported() {
  if (typeof window === 'undefined') return false;
  return 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance !== 'undefined';
}

// Warm up voices list in Chromium so the first utterance has regional voices loaded
if (typeof window !== 'undefined' && isSpeechSynthesisSupported()) {
  try {
    window.speechSynthesis.getVoices();
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', () => {
        window.speechSynthesis.getVoices();
      });
    }
  } catch {
    // ignore
  }
}

/**
 * Unlocks speechSynthesis inside a synchronous user click/tap gesture so subsequent
 * async replies (e.g., after SpeechRecognition finishes) are allowed by browser autoplay policies.
 */
export function primeSpeechSynthesis() {
  if (primed || !isSpeechSynthesisSupported()) return;
  try {
    const synth = window.speechSynthesis;
    if (synth.paused) synth.resume();
    if (!synth.speaking && !synth.pending) {
      const silent = new window.SpeechSynthesisUtterance(' ');
      silent.volume = 0;
      silent.rate = 2;
      synth.speak(silent);
    }
    primed = true;
  } catch {
    // ignore
  }
}

export function mapSpeechError(errorCode) {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'mic-blocked';
    case 'audio-capture':
      return 'no-mic';
    case 'no-speech':
      return 'no-speech';
    case 'network':
      return 'network';
    case 'language-not-supported':
      return 'language-not-supported';
    case 'aborted':
      return 'aborted';
    default:
      return 'noisy';
  }
}

export function createSpeechRecognizer({
  lang = 'en-IN',
  onInterim,
  onFinal,
  onError,
  onEnd,
}) {
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRec) {
    return null;
  }

  const recognition = new SpeechRec();
  recognition.lang = lang;
  recognition.interimResults = true;
  recognition.maxAlternatives = 3;
  recognition.continuous = false;

  let finished = false;
  let latestInterim = '';

  recognition.onresult = (event) => {
    let interim = '';
    let finalText = '';

    for (let i = 0; i < event.results.length; i++) {
      const result = event.results[i];
      const transcript = result[0]?.transcript || '';
      if (result.isFinal) {
        finalText += (finalText ? ' ' : '') + transcript;
      } else {
        interim += (interim ? ' ' : '') + transcript;
      }
    }

    if (interim.trim()) {
      latestInterim = interim.trim();
      if (onInterim) {
        onInterim(latestInterim);
      }
    }

    if (finalText.trim() && !finished) {
      finished = true;
      latestInterim = '';
      try {
        recognition.stop();
      } catch {
        // ignore
      }
      if (onFinal) {
        onFinal(finalText.trim());
      }
    }
  };

  recognition.onerror = (event) => {
    if (finished) return;
    finished = true;
    if (onError) {
      onError(mapSpeechError(event.error), event.error);
    }
  };

  recognition.onend = () => {
    if (!finished) {
      finished = true;
      if (latestInterim) {
        const text = latestInterim;
        latestInterim = '';
        if (onFinal) onFinal(text);
      } else if (onError) {
        onError('no-speech', 'ended-without-result');
      }
    }
    if (onEnd) onEnd();
  };

  return {
    start() {
      try {
        recognition.start();
        return true;
      } catch (err) {
        const msg = String(err?.name || err?.message || '');
        if (/InvalidStateError|already started/i.test(msg)) {
          setTimeout(() => {
            if (finished) return;
            try {
              recognition.start();
            } catch (retryErr) {
              if (onError) onError('noisy', retryErr?.message || 'start-retry-failed');
            }
          }, 160);
          return true;
        }
        if (onError) onError('mic-blocked', err?.message || 'start-failed');
        return false;
      }
    },
    stop() {
      try {
        recognition.stop();
      } catch {
        // ignore
      }
    },
    abort() {
      finished = true;
      latestInterim = '';
      try {
        recognition.abort();
      } catch {
        // ignore
      }
    },
  };
}

export function hasVoiceForLang(langCode = 'en-IN') {
  if (!isSpeechSynthesisSupported()) return false;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return true;
  const prefix = langCode.split('-')[0].toLowerCase();
  return voices.some((v) => v.lang.toLowerCase().startsWith(prefix));
}

function pickBestVoice(langCode) {
  if (!isSpeechSynthesisSupported()) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices || voices.length === 0) return null;

  const exact = voices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase());
  if (exact) return exact;

  const prefix = langCode.split('-')[0].toLowerCase();
  const partial = voices.find((v) => v.lang.toLowerCase().startsWith(prefix));
  if (partial) return partial;

  return (
    voices.find((v) => v.lang.toLowerCase() === 'en-in') ||
    voices.find((v) => v.lang.toLowerCase().startsWith('en')) ||
    voices[0]
  );
}

export function stopSpeaking() {
  if (!isSpeechSynthesisSupported()) return;
  try {
    if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
      window.speechSynthesis.cancel();
      lastCancelAt = Date.now();
    }
  } catch {
    // ignore
  }
}

export function speakText(text, langCode = 'en-IN') {
  return new Promise((resolve) => {
    if (!text || !isSpeechSynthesisSupported()) {
      resolve();
      return;
    }

    try {
      const synth = window.speechSynthesis;
      if (synth.speaking || synth.pending) {
        synth.cancel();
        lastCancelAt = Date.now();
      }
      if (synth.paused) {
        synth.resume();
      }

      const elapsedSinceCancel = Date.now() - lastCancelAt;
      const delayMs = elapsedSinceCancel < 90 ? 90 - elapsedSinceCancel : 0;

      const speakInternal = (useAssignedVoice) => {
        const utterance = new window.SpeechSynthesisUtterance(text);
        activeUtterance = utterance;
        utterance.lang = langCode;
        utterance.rate = 0.96;
        utterance.pitch = 1.0;

        if (useAssignedVoice) {
          const voice = pickBestVoice(langCode);
          if (voice) {
            utterance.voice = voice;
          }
        }

        let settled = false;
        const done = () => {
          if (!settled) {
            settled = true;
            if (activeUtterance === utterance) {
              activeUtterance = null;
            }
            resolve();
          }
        };

        utterance.onend = done;
        utterance.onerror = () => {
          // If assigned voice failed, retry once with default system voice
          if (useAssignedVoice && utterance.voice && !settled) {
            settled = true;
            speakInternal(false);
            return;
          }
          done();
        };

        setTimeout(done, Math.min(14000, Math.max(3500, text.length * 110)));
        synth.speak(utterance);
      };

      if (delayMs > 0) {
        setTimeout(() => speakInternal(true), delayMs);
      } else {
        speakInternal(true);
      }
    } catch {
      resolve();
    }
  });
}
