import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.jsx';

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  window.addEventListener('load', async () => {
    try {
      await navigator.serviceWorker.register('/sw.js');
      await navigator.serviceWorker.ready;
      // Warm Cache Storage with already-loaded same-origin JS/CSS resources so offline works on first visit
      if ('caches' in window && typeof performance !== 'undefined') {
        const cache = await caches.open('voicekhata-offline-v1');
        const origin = window.location.origin;
        const resourceUrls = performance
          .getEntriesByType('resource')
          .map((entry) => entry.name)
          .filter((url) => url.startsWith(origin));
        await Promise.all(
          resourceUrls.map(async (url) => {
            const existing = await cache.match(url);
            if (!existing) {
              try {
                const res = await fetch(url);
                if (res && res.ok) await cache.put(url, res);
              } catch {
                // ignore individual asset failures
              }
            }
          })
        );
      }
    } catch {
      // Service worker unavailable; localStorage still persists ledger data offline
    }
  });
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
);
