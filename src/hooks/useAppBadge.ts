import { useEffect } from 'react';

/**
 * Syncs the native home-screen app icon badge with the active cart item count
 * on devices supporting the Badging API (Android Chrome, iOS 16.4+ PWA, Desktop PWA).
 */
export function useAppBadge(count: number) {
  useEffect(() => {
    if (typeof navigator === 'undefined') return;

    if (count > 0 && typeof navigator.setAppBadge === 'function') {
      navigator.setAppBadge(count).catch(() => {
        // Ignore permission or unsupported platform errors
      });
    } else if (count === 0 && typeof navigator.clearAppBadge === 'function') {
      navigator.clearAppBadge().catch(() => {
        // Ignore errors
      });
    }
  }, [count]);
}
