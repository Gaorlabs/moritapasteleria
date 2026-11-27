export function triggerHaptic(durationMs = 15): void {
  try {
    if (
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function'
    ) {
      navigator.vibrate(durationMs);
    }
  } catch {
    // Ignore on browsers that restrict vibration API
  }
}
