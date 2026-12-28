import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';

// Register immediately (module scripts are deferred, so window 'load' may already have fired!)
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  navigator.serviceWorker
    .register('/sw.js', { scope: '/', updateViaCache: 'none' })
    .then((reg) => {
      reg.update().catch(() => {});
    })
    .catch((err) => {
      console.warn('[LeoVantage Admin OS] Service Worker registration skipped:', err?.message);
    });
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
