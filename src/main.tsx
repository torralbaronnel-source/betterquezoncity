import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { App } from './App';
import { LangProvider } from './lib/lang';
import './styles.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LangProvider>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </LangProvider>
  </StrictMode>,
);

// A deploy replaces the hashed chunks; a tab opened before it fails the next
// lazy import ("Something did not load"). Vite fires vite:preloadError for
// exactly that: reload once to pick up the new shell. Guarded so a real,
// persistent failure does not reload in a loop.
//
// Do NOT preventDefault() here: Vite only rethrows the load failure when the
// event is not canceled. Swallowing it made the import resolve to undefined,
// which React then reported as "Cannot read properties of undefined (reading
// 'default')" instead of the real fetch error.
window.addEventListener('vite:preloadError', () => {
  const KEY = 'bqc-chunk-reload-at';
  const last = Number(sessionStorage.getItem(KEY) ?? 0);
  if (Date.now() - last > 10_000) {
    sessionStorage.setItem(KEY, String(Date.now()));
    window.location.reload();
  }
});

// PWA: offline shell + cached snapshots (see public/sw.js). Production only so
// the dev server never serves stale cached modules.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Offline support is an enhancement: ignore registration failures.
    });
  });
}
