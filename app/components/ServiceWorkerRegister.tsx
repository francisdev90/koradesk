'use client';

import { useEffect } from 'react';

export default function ServiceWorkerRegister() {
  useEffect(() => {
    if ('serviceWorker' in navigator && window.isSecureContext) {
      void navigator.serviceWorker.register('/sw.js').catch((error: unknown) => {
        console.error('Invlyra app setup could not finish.', error);
      });
    }
  }, []);

  return null;
}
