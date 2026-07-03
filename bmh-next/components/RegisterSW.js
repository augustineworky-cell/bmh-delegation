'use client';

import { useEffect } from 'react';

export default function RegisterSW() {
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {
        // Non-fatal — app still works without the service worker,
        // it just won't be installable as a home-screen app.
      });
    }
  }, []);

  return null;
}
