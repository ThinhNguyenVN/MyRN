/** Longest wait before the action runs anyway, even if the JS thread stays busy. */
const MAX_WAIT_MS = 500

/**
 * Runs `action` once the JS thread is idle, e.g. after a sheet's closing animation.
 * Replaces `InteractionManager.runAfterInteractions`, removed in React Native 0.87.
 * Older Safari has no `requestIdleCallback`, so web falls back to a timer.
 */
export function runWhenIdle(action: () => void): void {
  if (typeof requestIdleCallback === 'function') {
    requestIdleCallback(() => action(), { timeout: MAX_WAIT_MS })
    return
  }
  setTimeout(action, 0)
}
